import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const supabaseServer = () => {
  const cookieStore = cookies();
  const token = cookieStore.get("sb-token")?.value;

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      },
    }
  );
};
