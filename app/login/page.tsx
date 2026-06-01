"use client";

import { useRouter } from "next/navigation";
import { useState, useLayoutEffect } from "react";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // ✅ eye toggle

  const router = useRouter();

  // ✅ Prevent going back to login page after login
  useLayoutEffect(() => {
    const user = localStorage.getItem("user");

    if (user) {
      router.replace("/blog");
    }
  }, [router]);

  const handleLogin = async () => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!cleanEmail || !cleanPassword) {
      toast.error("Please fill all fields");
      return;
    }

    if (!emailPattern.test(cleanEmail)) {
      toast.error("Enter a valid email");
      return;
    }

    if (cleanPassword.length < 4) {
      toast.error("Password must be at least 4 characters");
      return;
    }

    try {
      setLoading(true);
      setPasswordError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: cleanEmail,
            password: cleanPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setPasswordError("incorrect password");
        return;
      }

      setPasswordError("");

      localStorage.setItem("user", JSON.stringify(data.user));

      toast.success("Login successful");

      // ✅ replace instead of push
      router.replace("/blog");

    } catch (error) {
      console.log(error);
      toast.error("Server error. Try again later");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">

      <div className="w-full max-w-md rounded-2xl bg-zinc-900 p-8 shadow-2xl">

        <h1 className="mb-2 text-center text-4xl font-bold text-white">
          Blog App
        </h1>

        <p className="mb-8 text-center text-zinc-400">
          Login to continue your journey
        </p>

        {/* EMAIL */}
        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-xl border border-zinc-700 bg-zinc-800 p-3 text-white outline-none"
        />

        {/* PASSWORD WITH EYE TOGGLE */}
        <div className="relative mb-2">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordError("");
            }}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-800 p-3 text-white outline-none pr-10"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
          >
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        </div>

        {passwordError && (
          <p className="text-red-500 text-sm mb-4">
            {passwordError}
          </p>
        )}

        {/* LOGIN BUTTON */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className={`w-full rounded-xl p-3 font-semibold text-white transition ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {/* REGISTER */}
        <p className="mt-6 text-center text-sm text-zinc-400">
          Don&apos;t have an account?{" "}
          <span
            onClick={() => router.push("/register")}
            className="cursor-pointer text-blue-500 hover:text-blue-400"
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}