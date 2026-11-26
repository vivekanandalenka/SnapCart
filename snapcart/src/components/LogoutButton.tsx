"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2.5 px-6 rounded-xl"
    >
      Log out
    </button>
  );
}