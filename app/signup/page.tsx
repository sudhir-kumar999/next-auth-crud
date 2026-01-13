"use client";

import { useState } from "react";
import { IUser } from "@/types/user";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

export default function SignupPage() {
  const [user, setUser] = useState<IUser>({
    name: "",
    email: "",
  });
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSignup = async () => {
    try {
      setLoading(true);

      const res = await api.post("/auth/signup", {
        name: user.name,
        email: user.email,
        password,
      });

      // ✅ success toaster
      toast.success(res.data.message || "Signup successful");

      // ✅ signup ke baad login page par redirect
      router.push("/login");

    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message || "Signup failed"
        );
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 justify-center h-[80vh]">
      <h2 className="text-2xl font-bold">Signup Page</h2>

      <input
        type="text"
        name="name"
        placeholder="Name"
        value={user.name}
        onChange={handleChange}
        className="border rounded p-2 w-72"
      />

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={user.email}
        onChange={handleChange}
        className="border rounded p-2 w-72"
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border rounded p-2 w-72"
      />

      <button
        onClick={handleSignup}
        disabled={loading}
        className="px-6 py-2 rounded bg-blue-500 text-white disabled:opacity-50"
      >
        {loading ? "Signing up..." : "Signup"}
      </button>
    </div>
  );
}
