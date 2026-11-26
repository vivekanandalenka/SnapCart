
import connectDb from "@/lib/db";
import emitEventHandler from "@/lib/emitEventHandler";
import DeliveryAssignment from "@/models/deliveryAssignment.models";
import Order from "@/models/order.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ orderid: string }> }
) {
  try {
    console.log("UPDATE ORDER STATUS API CALLED");

    await connectDb();

    const { orderid } = await params;

    console.log("Requested Order ID:", orderid);

    const { status } = await req.json();

    if (!status) {
      return NextResponse.json(
        { message: "Status is required" },
        { status: 400 }
      );
    }

    const order = await Order.findById(orderid).populate("user");

    console.log("Order found:", !!order);

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    // Update order status
    order.status = status;

    let deliveryBoysPayload: any[] = [];

    // Customer notification function
    const notifyCustomer = async () => {
      await order.populate("user");

      const customerSocketId = (order.user as any)?.socketId;

      console.log("CUSTOMER SOCKET ID:", customerSocketId);

      await emitEventHandler(
        "order-status-update",
        {
          orderId: order._id.toString(),
          status: order.status,
        },
        customerSocketId
      );
    };

    // Find and notify delivery boys
    if (status === "out for delivery" && !order.assignment) {
      const { latitude, longitude } = order.address;

      const nearByDeliveryBoys = await User.find({
        role: "deliveryBoy",
        location: {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: [
                Number(longitude),
                Number(latitude),
              ],
            },
            $maxDistance: 10000,
          },
        },
      });

      console.log("ORDER ADDRESS:", order.address);

      console.log(
        "NEARBY DELIVERY BOYS:",
        nearByDeliveryBoys.length
      );

      // Find delivery boys who are already busy
      const nearByIds = nearByDeliveryBoys.map(
        (boy) => boy._id
      );

      const busyIds = await DeliveryAssignment.find({
        assignedTo: { $in: nearByIds },
        status: "assigned",
      }).distinct("assignedTo");

      const busyIdSet = new Set(
        busyIds.map((id) => String(id))
      );

      // Remove busy delivery boys
      const availableDeliveryBoys = nearByDeliveryBoys.filter(
        (boy) => !busyIdSet.has(String(boy._id))
      );

      const candidates = availableDeliveryBoys.map(
        (boy) => boy._id
      );

      console.log(
        "AVAILABLE DELIVERY BOYS:",
        candidates.length
      );

      // No available delivery boys
      if (candidates.length === 0) {
        await order.save();

        await notifyCustomer();

        return NextResponse.json(
          {
            message: "There are no available delivery boys",
          },
          { status: 200 }
        );
      }

      // Create delivery assignment
      const deliveryAssignment = await DeliveryAssignment.create({
        order: order._id,
        broadcastedTo: candidates,
        status: "broadcasted",
      });

      // Populate order details
      await deliveryAssignment.populate("order");

      // Send new assignment notification to delivery boys
      for (const boyId of candidates) {
        const boy = await User.findById(boyId);

        if (boy?.socketId) {
          await emitEventHandler(
            "new-assignment",
            deliveryAssignment,
            boy.socketId
          );
        }
      }

      // Save assignment ID in order
      order.assignment = deliveryAssignment._id;

      deliveryBoysPayload = availableDeliveryBoys.map(
        (boy) => ({
          id: boy._id,
          name: boy.name,
          mobile: boy.mobile,
          latitude: boy.location?.coordinates[1],
          longitude: boy.location?.coordinates[0],
        })
      );
    }

    // Save updated order
    await order.save();

    // Notify customer about status update
    await notifyCustomer();

    return NextResponse.json(
      {
        message: "Order status updated successfully",
        assignment: order.assignment,
        availableBoys: deliveryBoysPayload,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Update status error:", error);

    return NextResponse.json(
      {
        message: `Update status error: ${error}`,
      },
      { status: 500 }
    );
  }
}
