import { createSupabaseServerClient } from "@/lib/supabaseServer";

/**
 * Current logged-in user return karta hai
 */
export async function getCurrentUser() {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user; // null | user
}

/**
 * User ka role return karta hai (admin | user)
 */
export async function getUserRole() {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Role fetch error:", error.message);
    return null;
  }

  return profile?.role as "admin" | "user";
}

/**
 * Admin guard helper
 */
export async function requireAdmin() {
  const role = await getUserRole();

  if (role !== "admin") {
    throw new Error("Unauthorized: Admin only");
  }
}

/**
 * Login guard helper
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Unauthorized: Login required");
  }

  return user;
}
