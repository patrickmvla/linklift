import { db } from "@/db";
import { clicks } from "@/db/schema";
import { createHash } from "crypto";
import { NextApiRequest } from "next";
import { NextRequest, NextResponse } from "next/server";
import { verifySignature } from "@upstash/qstash/dist/nextjs";

export const runtime = "edge";

const getCountryFromIp = async (ip: string) => {
  try {
    const response = await fetch(`https://ipapi.co/${ip}/json`);
    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.country_code || null;
  } catch {
    return null;
  }
};

const handler = async (req: NextRequest) => {
  try {
    const body = await req.json();
    const { shortCode, ip, userAgent, referrer } = body;

    const ipHash = createHash("sha256")
      .update(ip || "")
      .digest("hex");
    const countryCode = ip ? await getCountryFromIp(ip) : null;

    await db.insert(clicks).values({
      shortCode: shortCode,
      ipHash: ipHash,
      userAgent: userAgent,
      referrer: referrer,
      countryCode: countryCode,
    });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("signature")) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
};

export const POST = verifySignature(
  handler as unknown as (req: NextApiRequest) => Promise<Response>
);
