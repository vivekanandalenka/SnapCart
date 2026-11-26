
import connectDb from "@/lib/db";

import { NextRequest, NextResponse } from "next/server";
import Message from "@/models/message.model";
import Order from "@/models/order.model";

export async function POST(req: NextRequest) {
    try {
        await connectDb();

        const { roomId } = await req.json();

        let room = await Order.findById(roomId);

        if (!room) {
            return NextResponse.json(
                { message: `room not found` },
                { status: 400 }
            );
        }

        const messages = await Message.find({
            roomId: room._id,
        }).sort({ createdAt: 1 });

        return NextResponse.json(
            messages,
            { status: 200 }
        );
    } catch (error) {
        console.log("Get messages error:", error);

        return NextResponse.json(
            { message: `get messages error ${error}` },
            { status: 500 }
        );
    }
}
