
import connectDb from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import Grocery from "@/models/grocery.models";

export async function POST(req: NextRequest) {
    try {
        await connectDb();

        const session = await auth();

        if (session?.user?.role !== "admin") {
            return NextResponse.json(
                { message: "You are not admin" },
                { status: 403 }
            );
        }

        const formData = await req.formData();
        const groceryId = formData.get("groceryId");

        if (!groceryId || typeof groceryId !== "string") {
            return NextResponse.json(
                { message: "Please provide grocery ID" },
                { status: 400 }
            );
        }

        const grocery = await Grocery.findById(groceryId);

        if (!grocery) {
            return NextResponse.json(
                { message: "Grocery not found" },
                { status: 404 }
            );
        }

        await Grocery.findByIdAndDelete(groceryId);

        return NextResponse.json(
            {
                message: "Grocery deleted successfully",
            },
            { status: 200 }
        );

    } catch (error) {
        console.log("Delete grocery error:", error);

        return NextResponse.json(
            {
                message: "Delete grocery failed",
                error: error instanceof Error
                    ? error.message
                    : String(error),
            },
            { status: 500 }
        );
    }
}
