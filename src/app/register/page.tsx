
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const router = useRouter();

  function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const users = JSON.parse(
      localStorage.getItem("findit-users") || "[]"
    );

    const existingUser = users.find(
      (user: { email: string }) => user.email === email
    );

    if (existingUser) {
      setMessage("This email is already registered.");
      return;
    }

    users.push({ name, email, password });

    localStorage.setItem("findit-users", JSON.stringify(users));

    setMessage("Registration successful! Redirecting to login...");

    setTimeout(() => {
      router.push("/login");
    }, 1000);
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={handleRegister}
        className="w-full max-w-md space-y-4 rounded-xl border p-8 shadow"
      >
        <h1 className="text-3xl font-bold">Create Account</h1>

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-lg border p-3"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-lg border p-3"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full rounded-lg border p-3"
        />

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 p-3 text-white"
        >
          Register
        </button>

        {message && <p className="text-green-600">{message}</p>}

        <p>
          Already have an account? <Link href="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
