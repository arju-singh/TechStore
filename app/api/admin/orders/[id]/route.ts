import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { getOrderById, updateOrderStatus, type OrderStatus } from "@/lib/orders";
import { restoreStock } from "@/lib/products";

const ALLOWED: OrderStatus[] = [
  "pending",
  "confirmed",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
  "quote_requested",
  "quoted",
  "credit_invoiced",
];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const { id } = await params;
  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const status = body?.status;
  if (!ALLOWED.includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const before = await getOrderById(id);
  if (!before) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  const order = await updateOrderStatus(id, status);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  // Cancelling an order that was holding stock puts that stock back on sale.
  // (Quote requests never reserved any; an already-cancelled order already released it.)
  const heldStock = !["cancelled", "quote_requested", "quoted"].includes(before.status);
  if (status === "cancelled" && heldStock) {
    await Promise.all(before.items.map((it) => restoreStock(it.slug, it.qty)));
  }
  return NextResponse.json({ order });
}
