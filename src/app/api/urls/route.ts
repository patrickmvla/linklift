import { db } from "@/db";
import { urls } from "@/db/schema";
import { auth } from "@clerk/nextjs/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { ratelimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

const createUrlSchema = z.object({
  longUrl: z.string().url(),
  expiresAt: z.string().datetime().optional(),
});

export const POST = async (req: Request) => {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const ip = (await headers()).get("x-forwarded-for");
    const { success } = await ratelimit.limit(ip ?? "127.0.0.1");

    if (!success) {
      return new Response("Too many requests", { status: 429 });
    }

    const body = await req.json();
    const parsedBody = createUrlSchema.safeParse(body);

    if (!parsedBody.success) {
      return new Response(JSON.stringify(parsedBody.error.issues), {
        status: 400,
      });
    }

    const { longUrl, expiresAt } = parsedBody.data;

    let shortCode;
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
        break;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        if (error.code === "23505") {
          attempts++;
          if (attempts >= maxAttempts) {
            return new Response("Failed to generate a unique short link.", {
              status: 500,
            });
          }
        } else {
          throw error;
        }
      }
    }

    return new Response(JSON.stringify({ shortCode }), { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

export const GET = async () => {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }
    const userUrls = await db.query.urls.findMany({
      where: (urls, { eq }) => eq(urls.userId, userId),
      orderBy: (urls, { desc }) => [desc(urls.createdAt)],
    });
    return new Response(JSON.stringify(userUrls), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
