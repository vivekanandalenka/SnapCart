
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    await connectDb();

    const { userId, location } = await req.json();

    if (!userId || !location) {
      return NextResponse.json(
        { message: "Missing userId or location" },
        { status: 400 }
      );
    }

    const { coordinates } = location;

    if (
      location.type !== "Point" ||
      !Array.isArray(coordinates) ||
      coordinates.length !== 2 ||
      !coordinates.every((value: number) =>
        Number.isFinite(value)
      )
    ) {
      return NextResponse.json(
        { message: "Invalid location coordinates" },
        { status: 400 }
      );
    }

    const user = await User.findOneAndUpdate(
      {
        _id: userId,
        role: "deliveryBoy",
      },
      {
        $set: { location },
      },
      {
        new: true,
      }
    );

    if (!user) {
      return NextResponse.json(
        { message: "Delivery boy not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Location updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.log("Update location error:", error);

    return NextResponse.json(
      { message: "Failed to update location" },
      { status: 500 }
    );
  }
}
