import { NextResponse } from "next/server";
import { getSiteInfo } from "@/lib/webflow";

export async function GET() {
  try {
    const site = await getSiteInfo();

    return NextResponse.json({
      status: "ok",
      site: {
        id: site.id,
        displayName: site.displayName,
        shortName: site.shortName,
        lastPublished: site.lastPublished,
        lastUpdated: site.lastUpdated,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
