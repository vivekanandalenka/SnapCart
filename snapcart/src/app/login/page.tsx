"use client";

import { EyeIcon, EyeOff, Leaf, Loader2, Lock, LogIn, Mail } from "lucide-react";
import React, { FormEvent, useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import googleImage from "@/assets/google.png";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formValid = email !== "" && password !== "";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-3 bg-gray-50 relative">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-3xl font-extrabold text-green-700"
      >
        Welcome Back
      </motion.h1>

      <motion.p className="text-gray-600 mb-4 flex items-center text-sm">
        Login To Snapcart
        <Leaf className="w-5 h-5 text-green-600" />
      </motion.p>

      <motion.form
        onSubmit={handleLogin}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col gap-3 w-full max-w-sm"
      >
        <div className="relative">
          <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type="email"
            placeholder="Enter your Email"
            className="w-full border border-gray-300 rounded-xl py-2.5 pl-10 pr-4 text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
          />
        </div>

        <div className="relative">
          <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            className="w-full border border-gray-300 rounded-xl py-2.5 pl-10 pr-4 text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />

          {showPassword ? (
            <EyeOff
              className="absolute right-3 top-3.5 w-5 h-5 text-gray-500 cursor-pointer"
              onClick={() => setShowPassword(false)}
            />
          ) : (
            <EyeIcon
              className="absolute right-3 top-3.5 w-5 h-5 text-gray-500 cursor-pointer"
              onClick={() => setShowPassword(true)}
            />
          )}
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={!formValid || loading}
          className={`w-full font-semibold py-2.5 rounded-xl transition-all duration-200 shadow-md inline-flex items-center justify-center gap-2 ${
            formValid
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Log In"}
        </button>

        <div className="flex items-center gap-2 text-gray-400 text-sm mt-1">
          <span className="flex-1 h-px bg-gray-400"></span>
          OR
          <span className="flex-1 h-px bg-gray-400"></span>
        </div>

        <button
          type="button"
          className="w-full flex items-center justify-center gap-3 border border-gray-300 hover:bg-gray-50 py-2.5 rounded-xl text-gray-700 font-medium transition-all duration-200"
          onClick={() => signIn("google", { callbackUrl: "/" })}
        >
          <Image src={googleImage} width={20} height={20} alt="google" />
          Continue with Google
        </button>
      </motion.form>

      <p className="text-gray-600 mt-3 text-sm flex items-center gap-1">
        Want to create an account?
        <LogIn className="w-4 h-4" />
        <Link href="/register" className="text-blue-500">
          Sign Up
        </Link>
      </p>
    </div>
  );
}

export default Login;