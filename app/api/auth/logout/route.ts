import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServer } from "@/lib/supabase-server";

export async function POST() {
  const cookieStore = cookies();
  cookieStore.delete("sb-token");

  const supabase = supabaseServer();
  await supabase.auth.signOut();

  return NextResponse.json({ success: true });
}
