"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { IUser } from "@/types/user";
import toast from "react-hot-toast";

interface ITodo {
  _id: string;
  title: string;
  completed: boolean;
}

export default function ProfilePage() {
  const router = useRouter();

  // Profile states
  const [user, setUser] = useState<IUser | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  // Todo states
  const [todos, setTodos] = useState<ITodo[]>([]);
  const [task, setTask] = useState("");

  // 🔹 Load profile + todos
  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      router.push("/login");
      return;
    }

    const loggedUser = JSON.parse(storedUser);

    const fetchProfile = async () => {
      try {
        const res = await api.get(
          `/profile?email=${loggedUser.email}`
        );
        setUser(res.data);
        setName(res.data.name);
      } catch {
        toast.error("Failed to load profile");
      }
    };

    const fetchTodos = async () => {
      try {
        const res = await api.get(
          `/todos?email=${loggedUser.email}`
        );
        setTodos(res.data);
      } catch {
        toast.error("Failed to load tasks");
      }
    };

    Promise.all([fetchProfile(), fetchTodos()]).finally(() =>
      setLoading(false)
    );
  }, [router]);

  // 🔹 UPDATE PROFILE
  const updateProfile = async () => {
    try {
      const res = await api.put("/profile", {
        email: user?.email,
        name,
      });

      toast.success(res.data.message || "Profile updated");
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch {
      toast.error("Update failed");
    }
  };

  // 🔹 DELETE ACCOUNT
  const deleteAccount = async () => {
    if (!confirm("Are you sure? This will delete your account.")) return;

    try {
      await api.delete("/profile", {
        data: { email: user?.email },
      });

      toast.success("Account deleted");
      localStorage.removeItem("user");
      router.push("/signup");
    } catch {
      toast.error("Failed to delete account");
    }
  };

  // 🔹 LOGOUT
  const logout = async () => {
    try {
      await api.post("/auth/logout");
      toast.success("Logged out successfully");
    } catch {
      toast.error("Logout failed");
    } finally {
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  // 🔹 ADD TODO
  const addTodo = async () => {
    if (!task.trim()) {
      toast.error("Task cannot be empty");
      return;
    }

    try {
      const res = await api.post("/todos", {
        title: task,
        userEmail: user?.email,
      });

      setTodos([...todos, res.data]);
      setTask("");
      toast.success("Task added");
    } catch {
      toast.error("Failed to add task");
    }
  };

  // 🔹 TOGGLE TODO
  const toggleTodo = async (id: string, completed: boolean) => {
    try {
      const res = await api.put("/todos", {
        id,
        completed: !completed,
      });

      setTodos(todos.map((t) => (t._id === id ? res.data : t)));
    } catch {
      toast.error("Failed to update task");
    }
  };

  // 🔹 DELETE TODO
  const deleteTodo = async (id: string) => {
    try {
      await api.delete("/todos", {
        data: { id },
      });

      setTodos(todos.filter((t) => t._id !== id));
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  if (loading) return <p className="text-center">Loading...</p>;
  if (!user) return null;

  return (
    <div className="flex justify-center items-start min-h-[80vh]">
      <div className="w-full max-w-xl bg-white shadow-lg rounded-xl p-8 space-y-6">

        {/* PROFILE SECTION */}
        <h2 className="text-2xl font-bold text-center">
          My Profile
        </h2>

        <div>
          <label className="block text-sm font-medium">Email</label>
          <p className="text-gray-700">{user.email}</p>
        </div>

        <div>
          <label className="block text-sm font-medium">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded mt-1"
          />
        </div>

        <button
          onClick={updateProfile}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Update Profile
        </button>

        <div className="flex gap-3">
          <button
            onClick={logout}
            className="w-full bg-gray-500 text-white py-2 rounded"
          >
            Logout
          </button>

          <button
            onClick={deleteAccount}
            className="w-full bg-red-500 text-white py-2 rounded"
          >
            Delete Account
          </button>
        </div>

        {/* TODO SECTION */}
        <hr />

        <h3 className="text-xl font-bold">My Tasks</h3>

        <div className="flex gap-2">
          <input
            value={task}
            onChange={(e) => setTask(e.target.value)}
            placeholder="New task"
            className="flex-1 border p-2 rounded"
          />
          <button
            onClick={addTodo}
            className="bg-green-600 text-white px-4 rounded"
          >
            Add
          </button>
        </div>

        <ul className="space-y-2">
          {todos.map((t) => (
            <li
              key={t._id}
              className="flex justify-between items-center border p-2 rounded"
            >
              <span
                onClick={() => toggleTodo(t._id, t.completed)}
                className={`cursor-pointer ${
                  t.completed ? "line-through text-gray-400" : ""
                }`}
              >
                {t.title}
              </span>

              <button
                onClick={() => deleteTodo(t._id)}
                className="text-red-500 text-sm"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
