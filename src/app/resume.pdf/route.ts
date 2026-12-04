import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { countsTraffic, getRedis, isBot } from "@/lib/redis";
import { profile } from "@/content";

export const dynamic = "force-dynamic";

/**
 * /resume.pdf: counts the download server-side, then serves content/resume.pdf
 * if it exists, otherwise redirects to the hosted copy (profile.resumeUrl).
 */
export async function GET(request: Request) {
  const redis = getRedis();
  if (redis && countsTraffic() && !isBot(request)) {
    try {
      await redis.incr("downloads:resume");
    } catch (error) {
      console.error("resume: counter failed", error);
    }
  }

  const file = path.join(process.cwd(), "content", "resume.pdf");
  if (fs.existsSync(file)) {
    return new Response(fs.readFileSync(file), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="Siddhartha-Katiyar-Resume.pdf"',
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  }

  const redirect = NextResponse.redirect(profile.resumeUrl, 302);
  redirect.headers.set("Cache-Control", "no-store");
  redirect.headers.set("X-Robots-Tag", "noindex");
  return redirect;
}
