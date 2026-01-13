import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { adminAuth } from "@/lib/adminAuth";

// 🔹 GET all users
export async function GET() {
  const auth = await adminAuth();
  if ("error" in auth) {
    return NextResponse.json(
      { message: auth.error },
      { status: auth.status }
    );
  }

  await connectDB();
  const users = await User.find().select("-password");
  return NextResponse.json(users);
}

// 🔹 UPDATE user
export async function PUT(req: Request) {
  const auth = await adminAuth();
  if ("error" in auth) {
    return NextResponse.json(
      { message: auth.error },
      { status: auth.status }
    );
  }

  const { id, name, email, role } = await req.json();

  const user = await User.findByIdAndUpdate(
    id,
    { name, email, role },
    { new: true }
  ).select("-password");

  return NextResponse.json({
    message: "User updated",
    user,
  });
}

// 🔹 DELETE user
export async function DELETE(req: Request) {
  const auth = await adminAuth();
  if ("error" in auth) {
    return NextResponse.json(
      { message: auth.error },
      { status: auth.status }
    );
  }

  const { id } = await req.json();

  await User.findByIdAndDelete(id);

  return NextResponse.json({
    message: "User deleted",
  });
}
