
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import { motion, AnimatePresence } from "motion/react";

import {
  ShieldCheck,
  UserRound,
  Bike,
  ArrowRight,
  Check,
  Smartphone,
  Loader2,
} from "lucide-react";

import axios from "axios";

const roles = [
  {
    label: "User",
    value: "user",
    icon: UserRound,
  },
  {
    label: "Delivery Boy",
    value: "deliveryBoy",
    icon: Bike,
  },
  {
    label: "Admin",
    value: "admin",
    icon: ShieldCheck,
  },
];

export default function EditRoleMobile() {
  const router = useRouter();
  const { update } = useSession();

  const [rolesList, setRolesList] = useState(roles);
  const [selectedRole, setSelectedRole] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // CHECK WHETHER ADMIN ALREADY EXISTS
  useEffect(() => {
    const checkForAdmin = async () => {
      try {
        const result = await axios.get("/api/check-for-admin");

        if (result.data.adminExist) {
          setRolesList((prev) =>
            prev.filter((role) => role.value !== "admin")
          );

          setSelectedRole((prev) =>
            prev === "admin" ? "" : prev
          );
        }
      } catch (error) {
        console.log("Check admin error:", error);
      }
    };

    checkForAdmin();
  }, []);

  // SUBMIT ROLE AND MOBILE
  const handleSubmit = async () => {
    setError("");

    if (!selectedRole) {
      setError("Please select your role");
      return;
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      setError("Enter a valid 10 digit mobile number");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/user/edit-role-mobile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: selectedRole,
          mobile,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      // UPDATE SESSION
      try {
        await update();
      } catch (e) {
        console.error("Session update failed:", e);
      }

      router.replace("/");
      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4faf5] flex items-center justify-center p-4">

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[700px] min-h-[510px] bg-white rounded-2xl shadow-lg px-6 py-10 md:px-12 flex flex-col items-center"
      >

        {/* HEADING */}
        <motion.h1
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl md:text-3xl font-bold text-green-700 mb-10"
        >
          Select Your Role
        </motion.h1>

        {/* ROLE CARDS */}
        <div className="flex flex-wrap justify-center gap-4">

          {rolesList.map((role, index) => {
            const Icon = role.icon;
            const isSelected = selectedRole === role.value;

            return (
              <motion.button
                key={role.value}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedRole(role.value)}
                className={`relative w-[130px] h-[125px] rounded-xl border-2 flex flex-col items-center justify-center gap-2 transition-colors duration-300
                  ${
                    isSelected
                      ? "border-green-600 bg-green-50 shadow-md"
                      : "border-gray-200 bg-white hover:border-green-300"
                  }`}
              >

                {/* SELECTED CHECK */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute top-2 right-2 bg-green-600 text-white rounded-full p-1"
                    >
                      <Check size={12} />
                    </motion.div>
                  )}
                </AnimatePresence>

                <Icon
                  size={28}
                  strokeWidth={1.8}
                  className={
                    isSelected
                      ? "text-green-700"
                      : "text-gray-600"
                  }
                />

                <span className="text-sm font-semibold text-gray-800">
                  {role.label}
                </span>

              </motion.button>
            );
          })}

        </div>

        {/* MOBILE NUMBER */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-[250px] mt-10"
        >

          <label className="block text-center text-sm font-semibold text-gray-700 mb-3">
            Enter Your Mobile No.
          </label>

          <div className="relative">

            <Smartphone
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="tel"
              value={mobile}
              maxLength={10}
              placeholder="eg. 0000000000"
              onChange={(e) =>
                setMobile(e.target.value.replace(/\D/g, ""))
              }
              className="w-full h-11 pl-10 pr-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
            />

          </div>
        </motion.div>

        {/* ERROR */}
        {error && (
          <p className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* GO TO HOME BUTTON */}
        <motion.button
          type="button"
          whileHover={
            selectedRole && mobile.length === 10 && !loading
              ? { scale: 1.04 }
              : {}
          }
          whileTap={{ scale: 0.96 }}
          onClick={handleSubmit}
          disabled={
            !selectedRole ||
            mobile.length !== 10 ||
            loading
          }
          className="mt-8 flex items-center gap-3 px-9 py-3 rounded-xl bg-green-600 text-white font-semibold text-sm shadow-md hover:bg-green-700 disabled:bg-gray-300 disabled:shadow-none disabled:cursor-not-allowed transition-colors"
        >

          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              Go to Home
              <ArrowRight size={18} />
            </>
          )}

        </motion.button>

      </motion.div>
    </div>
  );
}
