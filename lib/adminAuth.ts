import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

export async function adminAuth() {
  const cookieStore =await cookies(); // ✅ NO await
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return { error: "Unauthorized", status: 401 };
  }

  try {
    const decoded = verifyToken(token); // { id, role }

    await connectDB();
    // const decoded = verifyToken(token); // payload

const user = await User.findById(
  (decoded as any).userId // 🔥 FIX
);

    // const user = await User.findById(decoded.id);

    if (!user) {
      return { error: "User not found", status: 401 };
    }

    if (user.role !== "admin") {
      return { error: "Forbidden (Not Admin)", status: 403 };
    }

    return { user }; // ✅ success
  } catch (err) {
    return { error: "Invalid token", status: 401 };
  }
}
