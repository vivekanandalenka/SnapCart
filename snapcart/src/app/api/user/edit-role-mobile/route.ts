
import { auth } from "@/auth";
import connectDb from "@/lib/db";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_ROLES = ["user", "deliveryBoy", "admin"];

export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { role, mobile } = await req.json();
    const selectedRole = role as "user" | "deliveryBoy" | "admin";

    // CHECK VALID ROLE
    if (
      typeof role !== "string" ||
      !ALLOWED_ROLES.includes(role)
    ) {
      return NextResponse.json(
        { message: "Invalid role" },
        { status: 400 }
      );
    }

    // CHECK MOBILE NUMBER
    if (
      typeof mobile !== "string" ||
      !/^\d{10}$/.test(mobile.trim())
    ) {
      return NextResponse.json(
        { message: "Enter a valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    await connectDb();

    // FIND CURRENT USER
    const currentUser = await User.findOne({
      email: session.user.email
    });

    if (!currentUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    // CHECK WHETHER ADMIN ALREADY EXISTS
   if (selectedRole === "admin") {
      const existingAdmin = await User.findOne({
        role: "admin"
      });

      // ALLOW ONLY FIRST ADMIN
      if (
        existingAdmin &&
        String(existingAdmin._id) !== String(currentUser._id)
      ) {
        return NextResponse.json(
          { message: "Admin account already exists" },
          { status: 403 }
        );
      }
    }

    // UPDATE USER ROLE AND MOBILE
    currentUser.role = selectedRole;
    currentUser.mobile = mobile.trim();

    await currentUser.save();

    return NextResponse.json(
      {
        message: "Role and mobile updated successfully",
        id: currentUser._id.toString(),
        role: currentUser.role,
        mobile: currentUser.mobile
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("EDIT ROLE MOBILE ERROR:", error);

    return NextResponse.json(
      { message: "Update failed" },
      { status: 500 }
    );
  }
}
