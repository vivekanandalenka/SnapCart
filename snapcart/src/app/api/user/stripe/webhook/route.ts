
import connectDb from "@/lib/db";
import Order from "@/models/order.model";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
    const sig = req.headers.get("stripe-signature");
    const rawBody = await req.text();

    let event: Stripe.Event;

    try {
        // Check Stripe signature
        if (!sig) {
            return NextResponse.json(
                { message: "Stripe signature is missing" },
                { status: 400 }
            );
        }

        // Check webhook secret
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

        if (!webhookSecret) {
            console.log("STRIPE_WEBHOOK_SECRET is missing");

            return NextResponse.json(
                { message: "Webhook secret is missing" },
                { status: 500 }
            );
        }

        // Verify Stripe webhook
        event = stripe.webhooks.constructEvent(
            rawBody,
            sig,
            webhookSecret
        );

    } catch (error) {
        console.log("Signature verification failed:", error);

        return NextResponse.json(
            { message: "Invalid Stripe signature" },
            { status: 400 }
        );
    }

    try {
        // Handle successful payment
        if (event.type === "checkout.session.completed") {
            const session = event.data.object as Stripe.Checkout.Session;

            const orderId = session.metadata?.orderId;

            if (!orderId) {
                return NextResponse.json(
                    { message: "Order ID not found" },
                    { status: 400 }
                );
            }

            await connectDb();

            await Order.findByIdAndUpdate(orderId, {
                isPaid: true
            });
        }

        return NextResponse.json(
            { received: true },
            { status: 200 }
        );

    } catch (error) {
        console.log("Stripe webhook error:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
