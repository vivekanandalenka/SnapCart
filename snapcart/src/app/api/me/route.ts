
import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const session = await auth();

        if (!session || !session.user?.email) {
            return NextResponse.json(
                { message: "user is not authenticated" },
                { status: 401 }
            );
        }

        // Connect to MongoDB before querying User
        await connectDb();

        const user = await User.findOne({
            email: session.user.email
        }).select("-password");

        if (!user) {
            return NextResponse.json(
                { message: "user not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(user, { status: 200 });

    } catch (error) {
        console.log("Get me error:", error);

        return NextResponse.json(
            {
                message: "Failed to get user details",
                error: error instanceof Error ? error.message : String(error)
            },
            { status: 500 }
        );
    }
}
