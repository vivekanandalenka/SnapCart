
import { auth } from "@/auth";
import connectDb from "@/lib/db";
import Order from "@/models/order.model";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectDb();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const orders = await Order.find({
      user: session.user.id
    })
      .populate("assignedDeliveryBoy", "name mobile")
      .sort({ createdAt: -1 });

    return NextResponse.json(orders, { status: 200 });

  } catch (error) {
    console.log("Get all orders error:", error);

    return NextResponse.json(
      { message: `Get all orders error: ${error}` },
      { status: 500 }
    );
  }
}
