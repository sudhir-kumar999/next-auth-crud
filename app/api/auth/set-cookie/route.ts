import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { access_token } = await req.json();

    if (!access_token) {
      return NextResponse.json(
        { error: "Access token missing" },
        { status: 400 }
      );
    }

    // ✅ FIX: await cookies()
    const cookieStore = await cookies();

    cookieStore.set("sb-token", access_token, {
      httpOnly: true,
    //   secure: process.env.NODE_ENV === "production",
    secure: false,
      sameSite: "lax",
      path: "/",
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Set cookie error:", error);
    return NextResponse.json(
      { error: "Failed to set cookie" },
      { status: 500 }
    );
  }
}
