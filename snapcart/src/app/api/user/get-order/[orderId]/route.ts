
import { auth } from "@/auth";
import connectDb from "@/lib/db";
import Order from "@/models/order.model";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    await connectDb();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { message: "Please login first" },
        { status: 401 }
      );
    }

    const { orderId } = await params;

    const order = await Order.findById(orderId).populate(
      "assignedDeliveryBoy",
      "name mobile image profileImage avatar latitude longitude currentLocation location"
    );

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    const orderUserId = order.user?.toString();
    const loggedInUserId = (session.user as any).id;

    if (orderUserId !== loggedInUserId) {
      return NextResponse.json(
        { message: "You cannot access this order" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        order,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get order error:", error);

    return NextResponse.json(
      { message: "Failed to fetch order" },
      { status: 500 }
    );
  }
}
