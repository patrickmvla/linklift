import { db } from "@/db";
import { clicks, urls } from "@/db/schema";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const GET = async (
  req: Request,
  { params }: { params: { shortCode: string } }
) => {
  const { userId } = await auth();
  const { shortCode } = params;

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const [url] = await db
      .select({
        longUrl: urls.longUrl,
        shortCode: urls.shortCode,
      })
      .from(urls)
      .where(and(eq(urls.shortCode, shortCode), eq(urls.userId, userId)));

    if (!url) {
      return new Response("Not Found or Unauthorized", { status: 404 });
    }

    const clickData = await db
      .select()
      .from(clicks)
      .where(eq(clicks.shortCode, shortCode));

    return NextResponse.json({
      url,
      analytics: clickData,
    });
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
