import connectDb from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import uploadOnCloudinary from "@/lib/cloudinary";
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
        const name = formData.get("name");
        const category = formData.get("category");
        const price = formData.get("price");
        const unit = formData.get("unit");
        const file = formData.get("image");

        if (
            !groceryId ||
            typeof groceryId !== "string" ||
            !name ||
            typeof name !== "string" ||
            !category ||
            typeof category !== "string" ||
            !price ||
            typeof price !== "string" ||
            !unit ||
            typeof unit !== "string"
        ) {
            return NextResponse.json(
                { message: "Please fill all grocery details" },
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

        let imageUrl = grocery.image;

        // Upload new image only if selected
        if (file && typeof file !== "string") {
            imageUrl = await uploadOnCloudinary(file);

            if (!imageUrl) {
                throw new Error("Image upload failed");
            }
        }

        const updatedGrocery = await Grocery.findByIdAndUpdate(
            groceryId,
            {
                name,
                category,
                price: Number(price),
                unit,
                image: imageUrl,
            },
            { new: true }
        );

        return NextResponse.json(
            {
                message: "Grocery updated successfully",
                grocery: updatedGrocery,
            },
            { status: 200 }
        );
    } catch (error) {
        console.log("Edit grocery error:", error);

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
