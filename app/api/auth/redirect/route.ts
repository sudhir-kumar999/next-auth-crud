import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

export async function GET() {
  try {
    const supabase = createSupabaseServerClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    // ❌ Not logged in
    if (userError || !user) {
      return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_SITE_URL));
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_SITE_URL));
    }

    // 👑 Admin
    if (profile.role === "admin") {
      return NextResponse.redirect(new URL("/admin", process.env.NEXT_PUBLIC_SITE_URL));
    }

    // 👤 User
    return NextResponse.redirect(new URL("/profile", process.env.NEXT_PUBLIC_SITE_URL));
  } catch (err) {
    console.error("REDIRECT ERROR 👉", err);
    return NextResponse.redirect(new URL("/login", process.env.NEXT_PUBLIC_SITE_URL));
  }
}
