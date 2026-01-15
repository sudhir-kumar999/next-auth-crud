import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

/* ================= ADMIN PAGE ================= */
export default async function AdminPage() {
  /* 1️⃣ Auth check */
  const cookieStore = await cookies();
  const token = cookieStore.get("sb-token")?.value;

  if (!token) redirect("/login");

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: { Authorization: `Bearer ${token}` },
      },
    }
  );

  /* 2️⃣ Auth user */
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  /* 3️⃣ Admin role check */
  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (me?.role !== "admin") redirect("/profile");

  /* 4️⃣ Fetch ALL users */
  const { data: users, error } = await supabase
    .from("profiles")
    .select("id, name, email, role")
    .order("email");

  if (error) {
    return <p className="p-6">Error loading users</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 bg-white rounded">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2 text-left">Name</th>
              <th className="border p-2 text-left">Email</th>
              <th className="border p-2 text-left">Role</th>
              <th className="border p-2 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users?.map((u) => (
              <UserRow key={u.id} user={u} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= USER ROW ================= */
function UserRow({ user }: any) {
  /* 🔹 Update Name */
  async function updateName(formData: FormData) {
    "use server";

    const name = formData.get("name") as string;
    const cookieStore = await cookies();
    const token = cookieStore.get("sb-token")?.value;

    if (!token) return;

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${token}` },
        },
      }
    );

    await supabase
      .from("profiles")
      .update({ name })
      .eq("id", user.id);

    // 🔥 INSTANT UI UPDATE
    revalidatePath("/admin");
  }

  /* 🔹 Delete User */
  async function deleteUser() {
    "use server";

    const cookieStore = await cookies();
    const token = cookieStore.get("sb-token")?.value;

    if (!token) return;

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: {
          headers: { Authorization: `Bearer ${token}` },
        },
      }
    );

    await supabase.from("profiles").delete().eq("id", user.id);

    // 🔥 INSTANT UI UPDATE
    revalidatePath("/admin");
  }

  return (
    <tr>
      <td className="border p-2">
        <form action={updateName} className="flex gap-2">
          <input
            name="name"
            defaultValue={user.name ?? ""}
            className="border px-2 py-1 rounded w-full"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-3 py-1 rounded"
          >
            Save
          </button>
        </form>
      </td>

      <td className="border p-2 text-gray-600">{user.email}</td>
      <td className="border p-2">{user.role}</td>

      <td className="border p-2 text-center">
        <form action={deleteUser}>
          <button
            type="submit"
            className="bg-red-600 text-white px-3 py-1 rounded"
          >
            Delete
          </button>
        </form>
      </td>
    </tr>
  );
}
