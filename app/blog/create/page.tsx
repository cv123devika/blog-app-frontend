"use client";

import axios from "axios";
import { useState } from "react";
import { useRouter } from "next/navigation";
import TipTapEditor from "@/components/ui/TipTapEditor";

type User = {
  id: string;
  name: string;
};

const categories = [
  "Technology", "Programming", "Education", "Science",
  "Health", "Fitness", "Sports", "Entertainment",
  "Music", "Movies", "Business", "Finance",
  "Travel", "Lifestyle", "Food", "Gaming",
];

export default function CreateBlogPage() {
  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) { router.push("/login"); return; }

    const user: User = JSON.parse(storedUser);

    if (!title || !description || !category) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await axios.post(`${API}/blogs/create`, {
        title,
        description,
        category,
        author: user.name,
        userId: user.id,
      });

      router.push("/blog");
    } catch (err) {
      console.error(err);
      setError("Failed to create blog");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8 max-w-3xl mx-auto">

      {/* BACK */}
      <button
        onClick={() => router.push("/blog")}
        className="text-zinc-400 hover:text-white mb-6 block transition"
      >
        ← Back
      </button>

      <h1 className="text-3xl font-bold mb-6">Create Blog</h1>

      {error && <p className="text-red-400 mb-4">{error}</p>}

      {/* TITLE */}
      <input
        className="w-full p-3 mb-3 bg-zinc-800 rounded-lg outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition border border-zinc-700 text-white placeholder-zinc-500"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      {/* CATEGORY */}
      <select
        className="w-full p-3 mb-4 bg-zinc-800 rounded-lg outline-none border border-zinc-700 text-white"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        <option value="">Select Category</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      {/* TIPTAP EDITOR */}
      <div className="mb-6">
        <TipTapEditor value={description} onChange={setDescription} />
      </div>

      {/* BUTTONS */}
      <div className="flex gap-3">
        <button
          onClick={handleCreate}
          disabled={loading}
          className={`px-6 py-2 rounded-lg font-semibold transition ${
            loading ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Publishing..." : "Publish"}
        </button>

        <button
          onClick={() => router.push("/blog")}
          className="bg-zinc-700 hover:bg-zinc-600 px-6 py-2 rounded-lg transition"
        >
          Cancel
        </button>
      </div>

    </div>
  );
}