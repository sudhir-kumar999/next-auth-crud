"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseClient } from "@/lib/supabase-client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Email and password required");
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      /* 1️⃣ Supabase Login */
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.session) {
        alert(error?.message || "Login failed");
        setLoading(false);
        return;
      }

      const session = data.session;

      /* 2️⃣ Set httpOnly cookie on server */
      const cookieRes = await fetch("/api/auth/set-cookie", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_token: session.access_token,
        }),
      });

      if (!cookieRes.ok) {
        alert("Failed to set auth cookie");
        setLoading(false);
        return;
      }

      /* ⏳ Let cookie settle */
      await new Promise((r) => setTimeout(r, 300));

      /* 3️⃣ Ensure profile exists (NO role overwrite) */
      await fetch("/api/auth/create-profile", {
        method: "POST",
      });

      /* 4️⃣ Fetch profile from DB (single source of truth) */
      const profileRes = await fetch("/api/profile/me", {
        cache: "no-store",
      });

      if (!profileRes.ok) {
        alert("Failed to load profile");
        setLoading(false);
        return;
      }

      const profile = await profileRes.json();

      /* 5️⃣ 🔥 ROLE BASED REDIRECT */
      if (profile.role === "admin") {
        router.replace("/admin");
      } else {
        router.replace("/profile");
      }

      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      alert("Something went wrong during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-700 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">
          Welcome Back
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Login to your account
        </p>

        <div className="space-y-4">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </div>

        <p className="text-sm text-center text-gray-600 mt-6">
          Don&apos;t have an account?{" "}
          <span
            onClick={() => router.push("/signup")}
            className="text-indigo-600 font-medium cursor-pointer hover:underline"
          >
            Sign up
          </span>
        </p>
      </div>
    </div>
  );
}
