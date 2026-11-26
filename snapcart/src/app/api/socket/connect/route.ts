
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    console.log("SOCKET CONNECT API CALLED");

    try {
        await connectDb();

        const { userId, socketId } = await req.json();

        const user = await User.findByIdAndUpdate(
            userId,
            {
                socketId,
                isOnline: true
            },
            { new: true }
        );

        if (!user) {
            return NextResponse.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        console.log("User socket updated:", user._id, user.socketId);

        return NextResponse.json(
            { success: true, message: "Socket ID saved successfully" },
            { status: 200 }
        );

    } catch (error) {
        console.log("Socket connect error:", error);

        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}
