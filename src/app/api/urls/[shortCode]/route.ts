import { db } from "@/db";
import { clicks, urls } from "@/db/schema";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  req: NextRequest,
  { params }: { params: { shortCode: string } },
) => {
  try {
    const { userId } = await auth();
    const { shortCode } = params;

    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    // Security check: Ensure the link belongs to the authenticated user
    const [url] = await db
      .select()
      .from(urls)
      .where(and(eq(urls.shortCode, shortCode), eq(urls.userId, userId)))
      .limit(1);

    if (!url) {
      return new Response("Not Found or Unauthorized", { status: 404 });
    }

    const clickData = await db.query.clicks.findMany({
      where: eq(clicks.shortCode, shortCode),
      orderBy: (clicks, { desc }) => [desc(clicks.timestamp)],
    });

    return NextResponse.json(clickData);
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};

