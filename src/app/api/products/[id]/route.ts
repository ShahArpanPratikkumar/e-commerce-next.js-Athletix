import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireApiAdmin } from "@/lib/auth-helpers";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productApiSchema } from "@/lib/validations/product.schema";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

async function handleUpdate(req: NextRequest, context: RouteContext, partial: boolean) {
  const authResult = await requireApiAdmin();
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

  const schema = partial ? productApiSchema.partial() : productApiSchema;
  const parsed = schema.safeParse(body);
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
    const { id } = await context.params;
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/");
    return NextResponse.json({ product: updated }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  return handleUpdate(req, context, false);
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return handleUpdate(req, context, true);
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const authResult = await requireApiAdmin();
  if ("error" in authResult) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const { id } = await context.params;
    const result = await deleteProduct(id);
    if (!result.deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/");
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
