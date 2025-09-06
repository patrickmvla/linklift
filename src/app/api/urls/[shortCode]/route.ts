import { db } from "@/db";
import { urls } from "@/db/schema";
import { auth } from "@clerk/nextjs/server";
import { eq, and } from "drizzle-orm";

export const DELETE = async (
  req: Request,
  { params }: { params: { shortCode: string } }
) => {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { shortCode } = params;

    if (!shortCode) {
      return new Response("Short code is required", { status: 400 });
    }

    const [deletedUrl] = await db
      .delete(urls)
      .where(and(eq(urls.shortCode, shortCode), eq(urls.userId, userId)))
      .returning();

    if (!deletedUrl) {
      return new Response(
        "Link not found or you do not have permission to delete it.",
        { status: 404 }
      );
    }

    return new Response(JSON.stringify(deletedUrl), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response("Internal Server Error", { status: 500 });
  }
};
