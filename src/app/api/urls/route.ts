import { auth, currentUser } from "@clerk/nextjs/server";
import { Ratelimit } from "@upstash/ratelimit";
import { nanoid } from "nanoid";
import { NextRequest, NextResponse } from "next/server";
import { z, ZodError } from "zod";

import { db } from "@/db";
import { urls, users } from "@/db/schema";
import { redis } from "@/lib/redis";
import { eq } from "drizzle-orm";

const createUrlSchema = z.object({
  longUrl: z.string().url(),
  expiresAt: z.string().datetime().optional(),
});

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "10 s"),
  analytics: true,
});

export const POST = async (req: NextRequest) => {
  try {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
    const { success } = await ratelimit.limit(ip);
    if (!success) {
      return NextResponse.json({ error: "Too Many Requests" }, { status: 429 });
    }

    const body = await req.json();
    const { longUrl, expiresAt } = createUrlSchema.parse(body);

    const userEmail = user.emailAddresses[0]?.emailAddress;
    if (userEmail) {
      await db
        .insert(users)
        .values({
          id: userId,
          email: userEmail,
        })
        .onConflictDoUpdate({
          target: users.id,
          set: { email: userEmail, updatedAt: new Date() },
        });
    }

    let shortCode: string;
    let attempts = 0;
    const maxAttempts = 5;

    while (attempts < maxAttempts) {
      try {
        shortCode = nanoid(7);
        await db.insert(urls).values({
          shortCode,
          longUrl,
          userId,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        });
        return NextResponse.json(
          {
            shortCode,
            longUrl,
          },
          { status: 201 }
        );
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (dbError: any) {
        if (dbError?.code === "23505") {
          attempts++;
          continue;
        }
        throw dbError;
      }
    }

    return NextResponse.json(
      { error: "Failed to generate a unique short code." },
      { status: 500 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};

export const GET = async () => {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userUrls = await db.query.urls.findMany({
      where: eq(urls.userId, userId),
      orderBy: (urls, { desc }) => [desc(urls.createdAt)],
    });
    return NextResponse.json(userUrls);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
};
