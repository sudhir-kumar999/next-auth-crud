import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    // 1️⃣ Read cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("sb-token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2️⃣ Create Supabase client (token based)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      }
    );

    // 3️⃣ Direct profile query (NO auth.getUser)
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("ROLE QUERY ERROR:", error);
      return NextResponse.json(
        { error: "Failed to fetch role" },
        { status: 500 }
      );
    }

    // 4️⃣ Default role safety
    const role = data?.role ?? "user";

    return NextResponse.json({ role });
  } catch (err) {
    console.error("ROLE API CRASH:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
