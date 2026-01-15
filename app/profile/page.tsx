import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ProfileClient from "./ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sb-token")?.value;

  if (!token) {
    redirect("/login");
  }

  // ❌ Yahan DB query mat karo
  // ✅ Sirf auth check

  return <ProfileClient />;
}
