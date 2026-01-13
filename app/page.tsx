"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<{ name: string } | null>(null);

  useEffect(() => {
    setMounted(true);

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // ⛔ hydration-safe guard
  if (!mounted) {
    return null; // or skeleton
  }

  const isLoggedIn = !!user;

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="flex flex-col items-center justify-center gap-4">

        {!isLoggedIn && (
          <>
            <h1 className="bg-red-500 text-white p-8 rounded-xl text-3xl">
              Welcome to my CRUD Auth Page
            </h1>

            <Link href="/signup" className="border px-3 py-2 rounded">
              Register Page
            </Link>

            <Link href="/login" className="border px-3 py-2 rounded">
              Log in Page
            </Link>
          </>
        )}

        {isLoggedIn && (
          <>
            <h1 className="bg-green-500 text-white p-8 rounded-xl text-3xl">
              Welcome {user?.name} 👋
            </h1>

            <Link
              href="/profile"
              className="border px-3 py-2 rounded bg-blue-600 text-white"
            >
              Go to Profile
            </Link>
          </>
        )}

      </div>
    </div>
  );
}
