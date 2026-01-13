"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface IUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export default function AdminPage() {
  const [users, setUsers] = useState<IUser[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 row-level loading
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const router = useRouter();

  // 🔹 load users
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          toast.error("Please login again");
          router.push("/login");
        } else if (error.response?.status === 403) {
          toast.error("Access denied");
          router.push("/");
        } else {
          toast.error("Failed to load users");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // 🔹 UPDATE USER
  const updateUser = async (user: IUser) => {
    try {
      setUpdatingId(user._id);

      await api.put("/admin/users", {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      });

      toast.success("User updated");
      await fetchUsers();
    } catch {
      toast.error("Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  // 🔹 DELETE USER
  const deleteUser = async (id: string) => {
    if (!confirm("Delete this user?")) return;

    try {
      setDeletingId(id);
      await api.delete("/admin/users", { data: { id } });

      toast.success("User deleted");
      await fetchUsers();
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <p className="text-center mt-10 text-gray-500">
        Loading users...
      </p>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">
        Admin Panel
      </h1>

      {users.length === 0 ? (
        <p className="text-center text-gray-500">
          No users found
        </p>
      ) : (
        <table className="w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Role</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="text-center">
                <td className="border p-2">
                  <input
                    value={u.name}
                    onChange={(e) =>
                      setUsers((prev) =>
                        prev.map((x) =>
                          x._id === u._id
                            ? { ...x, name: e.target.value }
                            : x
                        )
                      )
                    }
                    className="border p-1 w-full"
                  />
                </td>

                <td className="border p-2">
                  <input
                    value={u.email}
                    onChange={(e) =>
                      setUsers((prev) =>
                        prev.map((x) =>
                          x._id === u._id
                            ? { ...x, email: e.target.value }
                            : x
                        )
                      )
                    }
                    className="border p-1 w-full"
                  />
                </td>

                <td className="border p-2">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      setUsers((prev) =>
                        prev.map((x) =>
                          x._id === u._id
                            ? {
                                ...x,
                                role: e.target.value as "user" | "admin",
                              }
                            : x
                        )
                      )
                    }
                    className="border p-1 w-full"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>

                <td className="border p-2 flex justify-center gap-2">
                  <button
                    onClick={() => updateUser(u)}
                    disabled={updatingId === u._id}
                    className="bg-blue-600 text-white px-3 py-1 rounded disabled:opacity-50"
                  >
                    {updatingId === u._id ? "Updating..." : "Update"}
                  </button>

                  <button
                    onClick={() => deleteUser(u._id)}
                    disabled={deletingId === u._id}
                    className="bg-red-600 text-white px-3 py-1 rounded disabled:opacity-50"
                  >
                    {deletingId === u._id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
