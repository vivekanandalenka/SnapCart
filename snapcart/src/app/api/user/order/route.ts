
import connectDb from "@/lib/db";
import emitEventHandler from "@/lib/emitEventHandler";
import Order from "@/models/order.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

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

        // Check missing fields
        const missingFields: string[] = [];

        if (!userId) missingFields.push("userId");

        if (!Array.isArray(items) || items.length === 0) {
            missingFields.push("items");
        }

        if (!paymentMethod) {
            missingFields.push("paymentMethod");
        }

        if (
            totalAmount === undefined ||
            totalAmount === null ||
            !Number.isFinite(Number(totalAmount))
        ) {
            missingFields.push("totalAmount");
        }

        if (!address || typeof address !== "object") {
            missingFields.push("address");
        }

        if (missingFields.length > 0) {
            console.log("Missing order fields:", missingFields);

            return NextResponse.json(
                {
                    message: "Required order fields are missing",
                    missingFields
                },
                { status: 400 }
            );
        }

        // Find user
        const user = await User.findById(userId);

        if (!user) {
            return NextResponse.json(
                { message: "user not found" },
                { status: 400 }
            );
        }

        // Create order
        const newOrder = await Order.create({
            user: userId,
            items,
            paymentMethod,
            totalAmount: Number(totalAmount),
            address
        });

        // Notify socket server
        await emitEventHandler("new-order", newOrder);

        return NextResponse.json(
            newOrder,
            { status: 201 }
        );

    } catch (error) {
        console.log("Place order error:", error);

        return NextResponse.json(
            { message: `place order error ${error}` },
            { status: 500 }
        );
    }
}


// GET USER ORDERS
export async function GET(req: NextRequest) {
    try {
        await connectDb();

        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");

        if (!userId) {
            return NextResponse.json(
                { message: "userId is required" },
                { status: 400 }
            );
        }

        const user = await User.findById(userId);

        if (!user) {
            return NextResponse.json(
                { message: "user not found" },
                { status: 404 }
            );
        }

        const orders = await Order.find({ user: userId })
            .populate("assignedDeliveryBoy", "name mobile")
            .sort({ createdAt: -1 });

        return NextResponse.json(
            { orders },
            { status: 200 }
        );

    } catch (error) {
        console.log("Fetch orders error:", error);

        return NextResponse.json(
            { message: `fetch orders error ${error}` },
            { status: 500 }
        );
    }
}
