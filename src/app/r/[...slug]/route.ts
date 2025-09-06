import { Hono } from "hono";
import { handle } from "hono/vercel";
import { db } from "@/db";
import { urls } from "@/db/schema";
import { eq } from "drizzle-orm";
import { redis } from "@/lib/redis";
import qstash from "@/lib/qstash";

export const runtime = "edge";

const app = new Hono().basePath("/r");

app.get("/:slug", async (c) => {
  const slug = c.req.param("slug");

  try {
    const cachedUrl = await redis.get<{
      longUrl: string;
      expiresAt: string | null;
    }>(slug);

    if (cachedUrl) {
      if (
        cachedUrl.expiresAt &&
        new Date(cachedUrl.expiresAt) < new Date()
      ) {
        return c.json({ message: "Link expired or not found" }, 404);
      }

      await qstash.publishJSON({
        body: {
          shortCode: slug,
          ip: c.req.header("x-forwarded-for") ?? c.req.header("x-real-ip"),
          userAgent: c.req.header("user-agent"),
          referrer: c.req.header("referer"),
        },
        url: `${process.env.QSTASH_URL}`,
      });

      return c.redirect(cachedUrl.longUrl, 302);
    }

    const [urlData] = await db
      .select({
        longUrl: urls.longUrl,
        expiresAt: urls.expiresAt,
      })
      .from(urls)
      .where(eq(urls.shortCode, slug))
      .limit(1);

    if (!urlData) {
      return c.json({ message: "Link not found" }, 404);
    }

    if (urlData.expiresAt && new Date(urlData.expiresAt) < new Date()) {
      return c.json({ message: "Link expired or not found" }, 404);
    }

    await redis.set(slug, JSON.stringify(urlData), {
      ex: 3600,
    });

    await qstash.publishJSON({
      body: {
        shortCode: slug,
        ip: c.req.header("x-forwarded-for") ?? c.req.header("x-real-ip"),
        userAgent: c.req.header("user-agent"),
        referrer: c.req.header("referer"),
      },
      url: `${process.env.QSTASH_URL}`,
    });

    return c.redirect(urlData.longUrl, 302);
  } catch (error) {
    console.error(error);
    return c.json({ message: "Internal Server Error" }, 500);
  }
});

export const GET = handle(app);

