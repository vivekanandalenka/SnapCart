
import { auth } from "@/auth";
import connectDb from "@/lib/db";
import DeliveryAssignment from "@/models/deliveryAssignment.models";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        await connectDb();

        const session = await auth();

        const deliveryBoyId = session?.user?.id;

        if (!deliveryBoyId) {
            return NextResponse.json(
                { message: "Delivery boy not authenticated" },
                { status: 401 }
            );
        }

        const activeAssignment =
            await DeliveryAssignment.findOne({
                assignedTo: deliveryBoyId,
                status: "assigned",
            })
                .populate({
                    path: "order",
                    populate: {
                        path: "address",
                    },
                })
                .lean();

        if (!activeAssignment) {
            return NextResponse.json(
                { active: false },
                { status: 200 }
            );
        }

        return NextResponse.json(
            {
                active: true,
                assignment: activeAssignment,
            },
            { status: 200 }
        );
    } catch (error) {
        console.log("Current order API error:", error);

        return NextResponse.json(
            { message: "Current order fetch failed" },
            { status: 500 }
        );
    }
}
