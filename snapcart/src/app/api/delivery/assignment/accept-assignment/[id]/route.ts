
import { auth } from "@/auth";
import connectDb from "@/lib/db";
import emitEventHandler from "@/lib/emitEventHandler";
import DeliveryAssignment from "@/models/deliveryAssignment.models";
import Order from "@/models/order.model";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDb();

    const { id } = await params;

    const session = await auth();
    const deliveryBoyId = session?.user?.id;

    if (!deliveryBoyId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const assignment = await DeliveryAssignment.findById(id);

    if (!assignment) {
      return NextResponse.json(
        { message: "Assignment not found" },
        { status: 404 }
      );
    }

    if (assignment.status !== "broadcasted") {
      return NextResponse.json(
        { message: "Assignment expired" },
        { status: 400 }
      );
    }

    // Check whether this delivery boy received this assignment
    const isCandidate = (assignment.broadcastedTo as mongoose.Types.ObjectId[]).some(
  (boyId: mongoose.Types.ObjectId) =>
    boyId.toString() === deliveryBoyId.toString()
);
    if (!isCandidate) {
      return NextResponse.json(
        { message: "You are not allowed to accept this assignment" },
        { status: 403 }
      );
    }

    // Check whether delivery boy already has another order
    const alreadyAssigned = await DeliveryAssignment.findOne({
      assignedTo: deliveryBoyId,
      status: "assigned"
    });

    if (alreadyAssigned) {
      return NextResponse.json(
        { message: "Already assigned to other order" },
        { status: 400 }
      );
    }

    const order = await Order.findById(assignment.order);

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    // Accept assignment
    assignment.assignedTo = deliveryBoyId;
    assignment.status = "assigned";
    assignment.acceptedAt = new Date();

    await assignment.save();

    // Save delivery boy details reference in Order
    order.assignedDeliveryBoy = deliveryBoyId;
    await order.save();

    await order.populate("assignedDeliveryBoy")

    await emitEventHandler("order-assigned",{
      orderId:order._id,
      assignedDeliveryBoy:order.assignedDeliveryBoy})

    // Remove this delivery boy from other pending assignments
    await DeliveryAssignment.updateMany(
      {
        _id: { $ne: assignment._id },
        broadcastedTo: deliveryBoyId,
        status: "broadcasted"
      },
      {
        $pull: { broadcastedTo: deliveryBoyId }
      }
    );

    return NextResponse.json(
      {
        message: "Order accepted successfully",
        success: true
      },
      { status: 200 }
    );

  } catch (error) {
    console.log("Accept assignment error:", error);

    return NextResponse.json(
      { message: `Accept assignment error: ${error}` },
      { status: 500 }
    );
  }
}
