import React from "react";
import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      {/* 🔹 Sidebar */}
      <aside className="w-56 bg-gray-900 text-white p-5">
        <h2 className="text-xl font-bold mb-6">Admin Panel</h2>

        <nav>
          <ul className="space-y-3">
            <li>
              <Link
                href="/admin"
                className="block px-2 py-1 rounded hover:bg-gray-800"
              >
                Dashboard
              </Link>
            </li>

            <li>
              <Link
                href="/profile"
                className="block px-2 py-1 rounded hover:bg-gray-800"
              >
                User Profile
              </Link>
            </li>

            <li className="pt-4">
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded"
                >
                  Logout
                </button>
              </form>
            </li>
          </ul>
        </nav>
      </aside>

      {/* 🔹 Main Content */}
      <main className="flex-1 bg-gray-100 p-6">
        {children}
      </main>
    </div>
  );
}
