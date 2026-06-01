"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type Blog = {
  _id: string;
  title: string;
  description: string;
  category: string;
  author: string;
  userId: string;
  likes: string[];
  comments: any[];
  createdAt: string;
};

type User = {
  id: string;
  name: string;
};

const getReadingTime = (text: string) => {
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / 200);
  return `${minutes} min read`;
};

export default function BlogsPage() {
  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [search, setSearch] = useState("");
  const [sortType, setSortType] = useState("latest");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"all" | "my">("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    "Technology", "Programming", "Education", "Science", "Health",
    "Fitness", "Sports", "Entertainment", "Music", "Movies",
    "Business", "Finance", "Travel", "Lifestyle", "Food", "Gaming",
  ];

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => { fetchBlogs(); }, []);

  useEffect(() => {
    if (message) { const t = setTimeout(() => setMessage(""), 3000); return () => clearTimeout(t); }
  }, [message]);

  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(""), 3000); return () => clearTimeout(t); }
  }, [error]);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setViewMode("all");
      const res = await axios.get(`${API}/blogs/all`);
      setBlogs(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch blogs");
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBlogs = async () => {
    if (!user) { setError("Please login first"); router.push("/login"); return; }
    try {
      setLoading(true);
      setViewMode("my");
      const res = await axios.get(`${API}/blogs/my/${user.id}`);
      setBlogs(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch your blogs");
    } finally {
      setLoading(false);
    }
  };

  const deleteBlog = async (id: string) => {
    try {
      const res = await axios.delete(`${API}/blogs/delete/${id}`);
      setMessage(res.data.message);
      fetchBlogs();
    } catch (err) {
      console.error(err);
      setError("Failed to delete blog");
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  const filteredBlogs = blogs
  .filter((blog) => {

    // CATEGORY FILTER
    const matchesCategory =
      selectedCategory === "All"
        ? true
        : blog.category === selectedCategory;

    // SEARCH FILTER
    const matchesSearch =
      blog.title.toLowerCase().includes(search.toLowerCase()) ||
      blog.description.toLowerCase().includes(search.toLowerCase()) ||
      blog.author.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  })

  .sort((a, b) => {
    if (sortType === "popular") {
      return (b.likes?.length || 0) - (a.likes?.length || 0);
    }

    if (sortType === "oldest") {
      return (
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
      );
    }

    return (
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
    );
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-white">

      {message && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-5 py-3 rounded-xl shadow-xl z-50">
          ✓ {message}
        </div>
      )}
      {error && (
        <div className="fixed top-5 right-5 bg-red-600 text-white px-5 py-3 rounded-xl shadow-xl z-50">
          ✕ {error}
        </div>
      )}

      {/* HEADER */}
      <div className="border-b border-zinc-800 bg-zinc-900 px-4 md:px-8 py-4 md:py-5">
        
        {/* DESKTOP: TITLE LEFT + FILTERS RIGHT | MOBILE: HAMBURGER + TITLE */}
        <div className="flex items-center justify-between mb-4 gap-3">
          {/* MOBILE FILTER TOGGLE */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden text-zinc-400 hover:text-white transition text-xl shrink-0"
            title="Filters"
          >
            ☰
          </button>

          {/* TITLE (LEFT) */}
          <div className="flex-1 md:flex-none">
            <h1 className="text-2xl md:text-3xl font-bold text-white">Blog Dashboard</h1>
            <p className="text-xs md:text-sm text-zinc-400">
              {user ? `Welcome, ${user.name}` : "Browse Blogs"}
            </p>
          </div>

          {/* DESKTOP FILTERS + AUTH (RIGHT) */}
          <div className="hidden md:flex gap-3 items-center flex-wrap justify-end">
            <input
              type="text"
              placeholder="Search blogs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-zinc-800 border border-zinc-700 px-4 py-2 rounded-lg text-white placeholder-zinc-500 outline-none focus:border-blue-500 transition text-sm"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-zinc-800 px-3 py-2 rounded-lg border border-zinc-700 text-white outline-none text-sm"
            >
              <option value="All">Categories</option>
              {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <select
              value={sortType}
              onChange={(e) => setSortType(e.target.value)}
              className="bg-zinc-800 px-3 py-2 rounded-lg border border-zinc-700 text-white outline-none text-sm"
            >
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="popular">Most Liked</option>
            </select>

            <Button onClick={fetchBlogs} size="sm" className={viewMode === "all" ? "bg-blue-600 hover:bg-blue-700" : "bg-zinc-800 hover:bg-zinc-700"}>
              All
            </Button>
            {user && (
              <Button onClick={fetchMyBlogs} size="sm" className={viewMode === "my" ? "bg-blue-600 hover:bg-blue-700" : "bg-zinc-800 hover:bg-zinc-700"}>
                My Blogs
              </Button>
            )}
            {user && <Button onClick={() => router.push("/blog/create")} size="sm" className="bg-zinc-800 hover:bg-zinc-700">+ Create</Button>}

            {user ? (
              <Button onClick={logout} className="bg-red-600 hover:bg-red-700 text-sm">
                Logout
              </Button>
            ) : (
              <Button onClick={() => router.push("/login")} className="text-sm">
                Login
              </Button>
            )}
          </div>
        </div>

        {/* MOBILE FILTERS DROPDOWN */}
        {showFilters && (
          <div className="md:hidden mt-4 space-y-3 pb-4">
            <input
              type="text"
              placeholder="Search blogs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 px-3 py-2 rounded-lg text-white placeholder-zinc-500 outline-none focus:border-blue-500 transition text-sm"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-zinc-800 px-3 py-2 rounded-lg border border-zinc-700 text-white outline-none text-sm"
            >
              <option value="All">Categories</option>
              {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <select
              value={sortType}
              onChange={(e) => setSortType(e.target.value)}
              className="w-full bg-zinc-800 px-3 py-2 rounded-lg border border-zinc-700 text-white outline-none text-sm"
            >
              <option value="latest">Latest</option>
              <option value="oldest">Oldest</option>
              <option value="popular">Most Liked</option>
            </select>

            <div className="space-y-2">
              <Button onClick={fetchBlogs} size="sm" className={`w-full ${viewMode === "all" ? "bg-blue-600 hover:bg-blue-700" : "bg-zinc-800 hover:bg-zinc-700"}`}>
                All Blogs
              </Button>
              {user && (
                <Button onClick={fetchMyBlogs} size="sm" className={`w-full ${viewMode === "my" ? "bg-blue-600 hover:bg-blue-700" : "bg-zinc-800 hover:bg-zinc-700"}`}>
                  My Blogs
                </Button>
              )}
              {user && <Button onClick={() => router.push("/blog/create")} size="sm" className="w-full">+ Create</Button>}
              {user ? (
                <Button onClick={logout} className="w-full bg-red-600 hover:bg-red-700">
                  Logout
                </Button>
              ) : (
                <Button onClick={() => router.push("/login")} className="w-full">
                  Login
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* BLOGS GRID */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 p-4 md:p-6">
        {loading ? (
          <div className="col-span-full flex justify-center py-20">
            <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent animate-spin rounded-full" />
          </div>
        ) : filteredBlogs.length > 0 ? (
          filteredBlogs.map((blog) => (
            <Card
              key={blog._id}
              onClick={() => router.push(`/blog/${blog._id}`)}
              className="bg-zinc-900 border-zinc-800 hover:border-zinc-500 hover:bg-zinc-800 transition-all cursor-pointer"
            >
              <CardContent className="p-4 md:p-5">

                <Badge className="bg-blue-600 text-white text-xs">{blog.category}</Badge>

                <h2 className="text-lg md:text-xl font-bold mt-3 text-white line-clamp-2">
                  {blog.title}
                </h2>
                <p className="text-xs text-zinc-500 mt-1">
                  By {blog.author}
                </p>

                <p className="text-xs text-zinc-500 mt-1">
                  {new Date(blog.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  {" · "}
                  {getReadingTime(blog.description.replace(/<[^>]*>/g, ""))}
                </p>

                <div
  className="text-zinc-400 mt-2 text-xs md:text-sm max-h-24 overflow-hidden"
  dangerouslySetInnerHTML={{
    __html: blog.description,
  }}
/>

                <Separator className="my-4 bg-zinc-800" />

                <div className="flex justify-between text-xs md:text-sm text-zinc-300">
                  <span>❤️ {blog.likes?.length || 0}</span>
                  <span>💬 {blog.comments?.length || 0}</span>
                </div>

                {blog.userId === user?.id && (
                  <div className="flex gap-3 mt-3 text-xs md:text-sm">
                    <button
                      onClick={(e) => { e.stopPropagation(); router.push(`/blog/edit/${blog._id}`); }}
                      className="text-yellow-400 hover:text-yellow-300 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteBlog(blog._id); }}
                      className="text-red-400 hover:text-red-300 transition"
                    >
                      Delete
                    </button>
                  </div>
                )}

              </CardContent>
            </Card>
          ))
        ) : (
          <p className="col-span-full text-center text-zinc-400 py-20">No blogs found</p>
        )}
      </div>

    </div>
  );
}