import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import {
  listAdminOrders,
  listUserOrders,
} from "@/lib/services/order.service";

export async function GET(req: NextRequest) {
  const authResult = await requireApiUser();
  if ("error" in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    if (authResult.user.role === "ADMIN") {
      const result = await listAdminOrders({
        status: searchParams.get("status") ?? undefined,
        search: searchParams.get("search") ?? undefined,
        page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
        limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 15,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await listUserOrders(
      authResult.user.id,
      searchParams.get("status") ?? undefined
    );
    return NextResponse.json({ orders }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
