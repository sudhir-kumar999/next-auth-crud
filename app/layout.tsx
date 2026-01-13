"use client";

import "./globals.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import api from "@/lib/axios";
import { Toaster } from "react-hot-toast";

interface StoredUser {
  name: string;
  email: string;
  role?: "user" | "admin";
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const syncUser = () => {
    const userStr = localStorage.getItem("user");

    if (userStr) {
      const user: StoredUser = JSON.parse(userStr);
      setIsLoggedIn(true);
      setIsAdmin(user.role === "admin");
    } else {
      setIsLoggedIn(false);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    syncUser();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout"); // backend clears cookie
    } catch (e) {
      console.error("Logout failed");
    } finally {
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-gray-100 text-gray-900">

        {/* Navbar */}
        <nav className="bg-white shadow-md">
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
            <h1 className="text-xl font-bold text-blue-600">
              Auth App
            </h1>

            <div className="flex gap-6 font-medium items-center">
              <Link href="/" className="hover:text-blue-600 transition">
                Home
              </Link>

              {!isLoggedIn && (
                <>
                  <Link href="/login" className="hover:text-blue-600 transition">
                    Login
                  </Link>
                  <Link href="/signup" className="hover:text-blue-600 transition">
                    Signup
                  </Link>
                </>
              )}

              {isLoggedIn && (
                <>
                  <Link href="/profile" className="hover:text-blue-600 transition">
                    Profile
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="text-purple-600 hover:underline"
                    >
                      Admin Panel
                    </Link>
                  )}

                  <button
                    onClick={handleLogout}
                    className="text-red-600 hover:underline"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t">
          <div className="max-w-6xl mx-auto px-6 py-4 text-center text-sm text-gray-500">
            © 2026 Auth App. All rights reserved.
          </div>
        </footer>

        {/* ✅ GLOBAL TOASTER */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#333",
              color: "#fff",
            },
          }}
        />

      </body>
    </html>
  );
}
