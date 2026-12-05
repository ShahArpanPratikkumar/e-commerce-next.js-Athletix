import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { getAdminStats } from "@/lib/services/stats.service";

export async function GET() {
  const authResult = await requireApiAdmin();
  if ("error" in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const stats = await getAdminStats();
    return NextResponse.json(stats, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch admin stats" },
      { status: 500 }
    );
  }
}
