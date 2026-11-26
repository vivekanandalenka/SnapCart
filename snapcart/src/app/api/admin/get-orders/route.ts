
import { auth } from "@/auth";
import connectDb from "@/lib/db";
import Order from "@/models/order.model";
import { NextRequest, NextResponse } from "next/server";

const allowedStatuses = [
    "pending",
    "confirmed",
    "out for delivery",
    "delivered",
    "cancelled"
];

export async function GET() {
    try {
        const session = await auth();

        if (session?.user?.role !== "admin") {
            return NextResponse.json(
                { message: "Only admin can view orders" },
                { status: 403 }
            );
        }

        await connectDb();

        const orders = await Order.find({})
            .populate("user assignedDeliveryBoy", "name email mobile")
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json(
            { orders },
            { status: 200 }
        );

    } catch (error) {
        console.log("Get orders error:", error);

        return NextResponse.json(
            { message: "Failed to get orders" },
            { status: 500 }
        );
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const session = await auth();

        if (session?.user?.role !== "admin") {
            return NextResponse.json(
                { message: "Only admin can update orders" },
                { status: 403 }
            );
        }

        await connectDb();

        const { orderId, status } = await req.json();

        if (!orderId || !allowedStatuses.includes(status)) {
            return NextResponse.json(
                { message: "Invalid order ID or status" },
                { status: 400 }
            );
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { status },
            { new: true, runValidators: true }
        );

        if (!updatedOrder) {
            return NextResponse.json(
                { message: "Order not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Order status updated successfully",
                order: updatedOrder
            },
            { status: 200 }
        );

    } catch (error) {
        console.log("Update order error:", error);

        return NextResponse.json(
            { message: "Failed to update order" },
            { status: 500 }
        );
    }
}
