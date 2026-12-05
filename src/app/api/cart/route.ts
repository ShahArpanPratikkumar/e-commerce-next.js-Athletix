import { NextRequest, NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth-helpers";
import {
  getUserCart,
  mergeGuestCartWithUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/order.schema";

export async function GET() {
  const authResult = await requireApiUser();
  if ("error" in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const items = await getUserCart(authResult.user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load cart" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const authResult = await requireApiUser();
  if ("error" in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }

  const parsed = cartSyncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const merge =
      typeof body === "object" &&
      body !== null &&
      "merge" in body &&
      Boolean((body as { merge?: boolean }).merge);

    const items = merge
      ? await mergeGuestCartWithUserCart(authResult.user.id, parsed.data.items)
      : await replaceUserCart(authResult.user.id, parsed.data.items);

    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update cart" },
      { status: 500 }
    );
  }
}
