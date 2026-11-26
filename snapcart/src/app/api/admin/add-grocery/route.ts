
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

        const groceriesData = formData.get("groceries");

        if (!groceriesData || typeof groceriesData !== "string") {
            return NextResponse.json(
                { message: "Please send grocery details" },
                { status: 400 }
            );
        }

        const groceries = JSON.parse(groceriesData);

        if (!Array.isArray(groceries) || groceries.length === 0) {
            return NextResponse.json(
                { message: "Please add at least one grocery" },
                { status: 400 }
            );
        }

        const groceryList = [];

        for (let i = 0; i < groceries.length; i++) {

            const { name, category, unit, price } = groceries[i];

            const file = formData.get(`image_${i}`);

            if (
                !name ||
                !category ||
                !unit ||
                !price ||
                !file ||
                typeof file === "string"
            ) {
                return NextResponse.json(
                    { message: `Please fill all details for grocery ${i + 1}, including its image` },
                    { status: 400 }
                );
            }

            const imageUrl = await uploadOnCloudinary(file);

            if (!imageUrl) {
                throw new Error(`Image upload failed for ${name}`);
            }

            groceryList.push({
                name,
                category,
                unit,
                price,
                image: imageUrl
            });
        }

        const savedGroceries = await Grocery.insertMany(groceryList);

        return NextResponse.json(
            {
                message: "All groceries added successfully",
                groceries: savedGroceries
            },
            { status: 201 }
        );

    } catch (error) {

        console.log(`add grocery error ${error}`);

        return NextResponse.json(
            {
                message: "Add grocery failed",
                error: error instanceof Error
                    ? error.message
                    : JSON.stringify(error)
            },
            { status: 500 }
        );
    }
}
