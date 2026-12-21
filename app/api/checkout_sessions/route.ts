import Stripe from "stripe";
import { NextResponse } from "next/server";
import { fetchFromCMS } from "@/app/lib/api";
import { isCourse } from "@/app/lib/courses";
import { parseQuantity } from "@/app/lib/quantity";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const cart = body.cart;
    // Items that need posting. Courses don't.
    const itemsToShip: { type?: string }[] = [];

    const line_items = await Promise.all(
      cart.map(async (item: any) => {
        const res = await fetchFromCMS(
          "sale-items",
          `filters[id][$eq]=${item.id}`,
        );
        const cmsProduct = res?.data?.[0];
        if (!cmsProduct) {
          throw new Error(`Product ${item.id} no longer available`);
        }
        if (!isCourse(cmsProduct)) itemsToShip.push(item);

        return {
          price_data: {
            currency: "gbp",
            product_data: {
              name: cmsProduct.title,
              images: item.image ? [item.image] : [],
              metadata: {
                productId: cmsProduct.id.toString(),
                documentId: cmsProduct.documentId
              },
            },
            unit_amount: cmsProduct.price * 100,
          },
          quantity: parseQuantity(item.quantity),
        };
      }),
    );

    const needsShipping = itemsToShip.length > 0;
    const isOnlyBrooch = itemsToShip.every(
      (item) => item.type === "pins" || item.type === "buttons",
    );

    type ShippingOption = Stripe.Checkout.SessionCreateParams.ShippingOption;

    const standardOption: ShippingOption = {
      shipping_rate_data: {
        display_name: "Standard",
        type: "fixed_amount",
        fixed_amount: { amount: 500, currency: "gbp" },
        delivery_estimate: {
          minimum: { unit: "business_day", value: 2 },
          maximum: { unit: "business_day", value: 4 },
        },
      },
    };

    const freeBroochOption: ShippingOption = {
      shipping_rate_data: {
        display_name: "Free Shipping",
        type: "fixed_amount",
        fixed_amount: { amount: 0, currency: "gbp" },
        delivery_estimate: {
          minimum: { unit: "business_day", value: 2 },
          maximum: { unit: "business_day", value: 4 },
        },
      },
    };

    const shipping_options: ShippingOption[] = isOnlyBrooch ? [freeBroochOption] : [standardOption];
    const expiresAt = Math.floor(Date.now() / 1000) + 30 * 60; 

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items,
        billing_address_collection: "required",
      ...(needsShipping && {
        shipping_address_collection: { allowed_countries: ["GB"] },
        shipping_options,
      }),
      phone_number_collection: { enabled: true },
      success_url: `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/cart`,
      expires_at: expiresAt, 
      metadata: {
        cart: JSON.stringify(
          cart.map((item: any) => ({
            id: item.id,
            quantity: parseQuantity(item.quantity),
          }))
        ),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Checkout session error:", err);
    return NextResponse.json(
      { error: "Failed to create session" },
      { status: 500 },
    );
  }
}
