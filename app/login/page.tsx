"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

 
  const [passwordError, setPasswordError] = useState("");

  const router = useRouter();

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
        // ✅ SIR REQUIREMENT CHANGE
        setPasswordError("incorrect password");
        return;
      }

     
      setPasswordError("");

      localStorage.setItem("user", JSON.stringify(data.user));

      toast.success("Login successful");

      router.push("/blog");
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

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setPasswordError(""); // ✅ clear error while typing
          }}
          className="mb-2 w-full rounded-xl border border-zinc-700 bg-zinc-800 p-3 text-white outline-none"
        />

        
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