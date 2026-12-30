import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      success: true,
      status: "healthy",
      service: "momentum",
      version: process.env.npm_package_version || "0.1.0",
      timestamp: new Date().toISOString()
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0"
      }
    }
  );
}
