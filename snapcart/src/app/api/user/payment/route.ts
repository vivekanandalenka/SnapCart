
import connectDb from "@/lib/db";
import Order from "@/models/order.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
    try {
        await connectDb();

        const {
            userId,
            items,
            paymentMethod,
            totalAmount,
            address
        } = await req.json();

        // Check required fields
        if (
            !items ||
            !Array.isArray(items) ||
            items.length === 0 ||
            !userId ||
            !paymentMethod ||
            totalAmount == null ||
            !address
        ) {
            return NextResponse.json(
                { message: "Please send all required details" },
                { status: 400 }
            );
        }

        const user = await User.findById(userId);

        if (!user) {
            return NextResponse.json(
                { message: "User not found" },
                { status: 404 }
            );
        }

        // Create order
        const newOrder = await Order.create({
            user: userId,
            items,
            paymentMethod,
            totalAmount,
            address
        });

        // Create Stripe Checkout Session
        const session = await stripe.checkout.sessions.create({
            allowed_payment_method_types: ["card"],
            mode: "payment",

            success_url: `${process.env.NEXT_BASE_URL}/user/order-sucess`,
            cancel_url: `${process.env.NEXT_BASE_URL}/user/order-cancel`,

            line_items: [
                {
                    price_data: {
                        currency: "inr",
                        product_data: {
                            name: "SnapCart Order Payment"
                        },
                        unit_amount: Math.round(Number(totalAmount) * 100)
                    },
                    quantity: 1
                }
            ],

            metadata: {
                orderId: newOrder._id.toString()
            }
        });

        return NextResponse.json(
            { url: session.url },
            { status: 200 }
        );

    } catch (error) {
        console.log("Order payment error:", error);

        return NextResponse.json(
            {
                message: "Order payment failed",
                error: error instanceof Error ? error.message : String(error)
            },
            { status: 500 }
        );
    }
}
