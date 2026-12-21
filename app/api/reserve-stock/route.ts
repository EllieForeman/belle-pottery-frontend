import { NextRequest, NextResponse } from "next/server";
import { parseQuantity } from "@/app/lib/quantity";

export async function POST(req: NextRequest) {
  try {
    const { cart } = await req.json();

    if (!Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      );
    }

    // Check every quantity before reserving anything
    const items = cart.map((item) => ({
      ...item,
      quantity: parseQuantity(item.quantity),
    }));

    const reservedIds: Array<number | string> = [];
    const failed: { id: number | string; title?: string }[] = [];

    for (const item of items) {
      const res = await fetch(
        `${process.env.STRAPI_URL}/api/sale-items/reserve`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
          },
          body: JSON.stringify({
            id: item.id,
            quantity: item.quantity,
          }),
        }
      );

      if (res.ok) {
        reservedIds.push(item.id);
      } else {
        failed.push({ id: item.id, title: item.title });
      }
    }

    if (reservedIds.length === 0) {
      return NextResponse.json(
        {
          error: "All items in your cart were just sold to other customers.",
          reservedIds,
          failed,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      reservedIds,
      failed,
    });
  } catch (err) {
    console.error("Reserve stock error", err);
    return NextResponse.json(
      { error: "Failed to reserve stock" },
      { status: 500 }
    );
  }
}
