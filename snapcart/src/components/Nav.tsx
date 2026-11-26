"use client";

import React, { FormEvent, useEffect, useRef } from "react";
import mongoose from "mongoose";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  LogOut,
  Package,
  Search,
  ShoppingCartIcon,
  User,
  PlusCircle,
  Boxes,
  ClipboardCheck,
  Menu,
} from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { signOut } from "next-auth/react";
import { createPortal } from "react-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useRouter } from "next/navigation";

interface IUser {
  _id?: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  mobile?: string;
  role: "user" | "deliveryBoy" | "admin";
  image?: string;
}

function Nav({ user }: { user: IUser }) {
  const [open, setOpen] = useState(false);
  const profileDropDown = useRef<HTMLDivElement>(null);
  const [searchBaropen, setSearchBarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");

  const { cartData } = useSelector((state: RootState) => state.cart);

  // Cart total quantity
  const cartCount = cartData.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: PointerEvent) => {
      if (
        profileDropDown.current &&
        !profileDropDown.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleClickOutside);

    return () =>
      document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();

    const query = search.trim();

    if (!query) {
      return router.push("/");
    }

    router.push(`/?q=${encodeURIComponent(query)}`);
    setSearch("");
    setSearchBarOpen(false);
  };

  // Empty Green Sidebar
  const sideBar = mounted
    ? createPortal(
        <AnimatePresence>
          {menuOpen && (
            <>
              {/* Background Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMenuOpen(false)}
                className="fixed inset-0 bg-black/50 z-[9998]"
              />

              {/* Green Sidebar */}
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 30,
                }}
                className="
                  fixed top-0 right-0
                  h-dvh w-[75vw] sm:w-[60%]
                  max-w-[380px]
                  z-[9999]
                  bg-gradient-to-b
                  from-green-800
                  via-green-700
                  to-green-900
                  shadow-2xl
                  flex flex-col
                  p-6
                  text-white
                "
              >
                {/* Close Button */}
                <div className="flex justify-between items-center mb-2">
                  <h1 className="font-extrabold text-2xl tracking-wide text-white/90">
                    {user.role} Panel
                  </h1>

                  <button
                    className="text-white/80 hover:text-red-400 text-2xl font-bold transition"
                    onClick={() => setMenuOpen(false)}
                  >
                    <X />
                  </button>
                </div>

                <div className="flex items-center gap-3 p-3 mt-3 rounded-xl bg-white/10 hover:bg-white/19 transition-all shadow-inner">
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-green-400/60 shadow-lg">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt="user"
                        fill
                        className="object-cover rounded-full"
                      />
                    ) : (
                      <User />
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold">{user.name}</h2>

                    <p className="text-xs text-green-200 capitalize tracking-wide">
                      {user.role}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 font-medium mt-6">
                  <Link
                    href={"/admin/add-grocery"}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/10 hover:bg-white/20 hover:pl-4 transition-all"
                  >
                    <PlusCircle className="w-5 h-5" />
                    Add Grocery
                  </Link>

                  <Link
                    href={"/admin/view-grocery"}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/10 hover:bg-white/20 hover:pl-4 transition-all"
                  >
                    <Boxes className="w-5 h-5" />
                    View Grocery
                  </Link>

                  <Link
                    href={"/admin/manage-orderr"}
                    className="flex items-center gap-3 p-3 rounded-lg bg-white/10 hover:bg-white/20 hover:pl-4 transition-all"
                  >
                    <ClipboardCheck className="w-5 h-5" />
                    Manage Orders
                  </Link>
                </div>

                <div className="my-5 border-t border-white/20"></div>

                <div
                  className="flex items-center gap-3 text-red-300 font-semibold mt-auto hover:bg-red-500/20 p-3 rounded-lg transition-all"
                  onClick={async () => await signOut({ callbackUrl: "/" })}
                >
                  <LogOut className="w-5 h-5 text-red-300" />
                  Logout
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )
    : null;

  return (
    <div className="w-[95%] fixed top-4 left-1/2 -translate-x-1/2 bg-linear-to-r from-green-500 to-green-700 rounded-2xl shadow-lg shadow-black/30 flex justify-between items-center h-20 px-4 md:px-8 z-50">
      <Link
        href={"/"}
        className="text-white font-extrabold text-2xl sm:text-3xl tracking-wide hover:scale-105 transition-transform"
      >
        Snapcart
      </Link>

      {user.role == "user" && (
        <form
          className="hidden md:flex items-center bg-white rounded-full px-4 py-2 w-1/2 max-w-lg shadow-md"
          onSubmit={handleSearch}
        >
          <Search className="text-gray-500 w-5 h-5 mr-2" />

          <input
            type="text"
            placeholder="search groceries..."
            className="w-full outline-none text-gray-700 placeholder-gray-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      )}

      <div className="flex items-center gap-3 md:gap-6 relative">
        {user.role == "user" && (
          <>
            <button
              type="button"
              className="bg-white rounded-full w-11 h-11 flex items-center justify-center shadow-md hover:scale-105 transition md:hidden"
              onClick={() => setSearchBarOpen((prev) => !prev)}
            >
              <Search className="text-green-600 w-6 h-6" />
            </button>

            {/* Cart Button */}
            <Link
              href={"/user/cart"}
              className="relative bg-white rounded-full w-11 h-11 flex items-center justify-center shadow-md hover:scale-105 transition"
            >
              <ShoppingCartIcon className="text-green-600 w-6 h-6" />

              {/* Cart Count */}
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-semibold shadow">
                {cartCount}
              </span>
            </Link>
          </>
        )}

        {/* Desktop Admin Links */}
        {user.role == "admin" && (
          <div className="hidden md:flex flex-row items-center gap-3">
            <Link
              href={"/admin/add-grocery"}
              className="flex items-center gap-2 bg-white text-gray-700 font-semibold px-4 py-2 rounded-full hover:bg-green-100 transition-all"
            >
              <PlusCircle className="w-5 h-5" />
              Add Grocery
            </Link>

            <Link
              href={"/admin/view-grocery"}
              className="flex items-center gap-2 bg-white text-gray-700 font-semibold px-4 py-2 rounded-full hover:bg-green-100 transition-all"
            >
              <Boxes className="w-5 h-5" />
              View Grocery
            </Link>

            <Link
              href={"/admin/manage-orders"}
              className="flex items-center gap-2 bg-white text-gray-700 font-semibold px-4 py-2 rounded-full hover:bg-green-100 transition-all"
            >
              <ClipboardCheck className="w-5 h-5" />
              Manage Orders
            </Link>
          </div>
        )}

        {/* Mobile Admin Menu Button */}
        {user.role == "admin" && (
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="md:hidden bg-white rounded-full w-11 h-11 flex items-center justify-center shadow-md hover:scale-105 transition"
          >
            <Menu className="text-green-600 w-6 h-6" />
          </button>
        )}

        {/* Profile Dropdown */}
        <div className="relative" ref={profileDropDown}>
          <div
            className="relative bg-white rounded-full w-11 h-11 flex items-center justify-center overflow-hidden shadow-md hover:scale-105 transition-transform cursor-pointer"
            onClick={() => setOpen((prev) => !prev)}
          >
            {user.image ? (
              <Image
                src={user.image}
                alt="user"
                fill
                className="object-cover rounded-full"
              />
            ) : (
              <User />
            )}
          </div>

          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-200 p-3 z-[999]"
              >
                <div className="flex items-center gap-3 px-3 py-2 border-b border-gray-100">
                  <div className="relative w-10 h-10 rounded-full bg-green-100 flex items-center justify-center overflow-hidden">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt="user"
                        fill
                        className="object-cover rounded-full"
                      />
                    ) : (
                      <User />
                    )}
                  </div>

                  <div>
                    <div className="text-gray-800 font-semibold">
                      {user.name}
                    </div>

                    <div className="text-xs text-gray-500 capitalize">
                      {user.role}
                    </div>
                  </div>
                </div>

                {user.role == "user" && (
                  <Link
                    href={"/user/my-orders"}
                    className="flex items-center gap-2 px-3 py-3 hover:bg-green-50 rounded-lg text-gray-700 font-medium"
                    onClick={() => setOpen(false)}
                  >
                    <Package className="w-5 h-5 text-green-600" />
                    My Orders
                  </Link>
                )}

                <button
                  className="flex items-center gap-2 w-full text-left px-3 hover:bg-red-50 rounded-lg text-gray-700 font-medium cursor-pointer transition"
                  onClick={() => {
                    setOpen(false);
                    signOut({ callbackUrl: "/login" });
                  }}
                >
                  <LogOut className="w-5 h-5 text-red-600 cursor-pointer" />
                  Log Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile Search Bar */}
          <AnimatePresence>
            {searchBaropen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="fixed top-24 left-1/2 -translate-x-1/2 w-[90%] bg-white rounded-full shadow-lg z-40 flex items-center px-4 py-2"
              >
                <Search className="text-gray-500 w-5 h-5 mr-2" />

                <form className="grow" onSubmit={handleSearch}>
                  <input
                    type="text"
                    className="w-full outline-none text-gray-700"
                    placeholder="Search groceries here...."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </form>

                <button
                  type="button"
                  onClick={() => setSearchBarOpen(false)}
                  className="cursor-pointer"
                >
                  <X className="text-gray-500 w-5 h-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {sideBar}
    </div>
  );
}

export default Nav;