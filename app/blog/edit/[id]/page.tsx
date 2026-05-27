"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import TipTapEditor from "@/components/ui/TipTapEditor";

const categories = [
  "Technology", "Programming", "Education", "Science", "Health",
  "Fitness", "Sports", "Entertainment", "Music", "Movies",
  "Business", "Finance", "Travel", "Lifestyle", "Food", "Gaming",
];

export default function EditBlogPage() {
  const params = useParams();
  const id = params?.id as string;

  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  // FETCH BLOG
  // FETCH BLOG
useEffect(() => {
  const fetchBlog = async () => {
    try {
      setFetching(true);

      // GET USER FROM LOCALSTORAGE
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        router.push("/login");
        return;
      }

      const user = JSON.parse(storedUser);

      // FETCH FULL BLOG
      const res = await axios.get(
        `${API}/blogs/single/${id}?userId=${user.id}`
      );

      console.log("FULL BLOG:", res.data);

      setTitle(res.data.title);
      setDescription(res.data.description);
      setCategory(res.data.category);

    } catch (err) {
      console.error(err);
      setError("Failed to load blog");
    } finally {
      setFetching(false);
    }
  };

  if (id && API) {
    fetchBlog();
  }
}, [id, API, router]);

  // UPDATE BLOG
  const handleUpdate = async () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) { router.push("/login"); return; }

    if (!title || !description || !category) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await axios.put(`${API}/blogs/update/${id}`, { title, description, category });
      router.push("/blog");
    } catch (err) {
      console.error(err);
      setError("Failed to update blog");
    } finally {
      setLoading(false);
    }
  };

  // KEY FIX: wait for BOTH fetching done AND description populated
  if (fetching) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8 max-w-4xl mx-auto">

      {/* BACK */}
      <button
        onClick={() => router.push("/blog")}
        className="text-zinc-400 hover:text-white mb-6 block transition"
      >
        ← Back
      </button>

      {/* TITLE */}
      <h1 className="text-3xl font-bold mb-6">Edit Blog</h1>

      {/* ERROR */}
      {error && <p className="text-red-400 mb-4">{error}</p>}

      {/* TITLE INPUT */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-zinc-300 mb-2">Blog Title</label>
        <input
          className="w-full p-3 bg-zinc-800 rounded-lg border border-zinc-700 outline-none focus:border-blue-500"
          placeholder="Enter blog title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      {/* CATEGORY */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-zinc-300 mb-2">Category</label>
        <select
          className="w-full p-3 bg-zinc-800 rounded-lg border border-zinc-700"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Select Category</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* DESCRIPTION — only mounts after description is ready */}
      <div className="mb-5">
        <label className="block text-sm font-medium text-zinc-300 mb-2">Description</label>
        <TipTapEditor value={description} onChange={setDescription} />
      </div>

      {/* BUTTONS */}
      <div className="flex gap-3">
        <button
          onClick={handleUpdate}
          disabled={loading}
          className={`px-6 py-2 rounded-lg font-semibold transition ${
            loading ? "bg-green-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Updating..." : "Update"}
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
