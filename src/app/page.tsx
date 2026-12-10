
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ItemCard from "../components/ItemCard";

type Item = {
  id: number;
  name: string;
  location: string;
  status: string;
  category: string;
};

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("Lost");
  const [category, setCategory] = useState("Personal");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [suggestion, setSuggestion] = useState("");
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  // GET API: Load items
  useEffect(() => {
    async function fetchItems() {
      try {
        const response = await fetch("/api/items");
        if (!response.ok) throw new Error("Unable to fetch items");

        const data: Item[] = await response.json();
        setItems(data);
      } catch (error) {
        console.error(error);
        setMessage("Unable to load items. Please refresh.");
      } finally {
        setLoading(false);
      }
    }

    fetchItems();
  }, []);

  // AI Category Suggestion using Gemini
  async function suggestCategory(value: string) {
    if (!value.trim()) return;

    setSuggestion("");
    setSuggestionLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/suggest-category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemName: value }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI suggestion failed");
      }

      setSuggestion(data.category);
    } catch (error) {
      console.error("AI category error:", error);
      setMessage("Unable to get AI category suggestion.");
    } finally {
      setSuggestionLoading(false);
    }
  }

  // POST API: Add item
  async function addItem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim() || !location.trim()) return;

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          location: location.trim(),
          status,
          category,
        }),
      });

      if (!response.ok) throw new Error("Unable to submit item");

      const newItem: Item = await response.json();

      setItems((previous) => [newItem, ...previous]);
      setName("");
      setLocation("");
      setStatus("Lost");
      setCategory("Personal");
      setSuggestion("");
      setMessage("Item reported successfully!");
    } catch (error) {
      console.error(error);
      setMessage("Unable to submit item. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // PUT API: Update item
  async function updateItem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editingId === null) return;
    if (!name.trim() || !location.trim()) return;

    setMessage("");

    try {
      const response = await fetch("/api/items", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingId,
          name: name.trim(),
          location: location.trim(),
          status,
          category,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to update item");
      }

      const updatedItem: Item = await response.json();

      setItems((previous) =>
        previous.map((item) =>
          item.id === editingId ? updatedItem : item
        )
      );

      setEditingId(null);
      setName("");
      setLocation("");
      setStatus("Lost");
      setCategory("Personal");
      setSuggestion("");
      setMessage("Item updated successfully!");
    } catch (error) {
      console.error(error);
      setMessage("Unable to update item.");
    }
  }

  // DELETE API: Delete item
  async function deleteItem(id: number) {
    try {
      const response = await fetch("/api/items", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) throw new Error("Unable to delete item");

      setItems((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (editingId === id) {
        cancelEdit();
      }

      setMessage("Item deleted successfully!");
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete item.");
    }
  }

  // Start editing an item
  function startEdit(item: Item) {
    setEditingId(item.id);
    setName(item.name);
    setLocation(item.location);
    setStatus(item.status);
    setCategory(item.category);
    setSuggestion("");
    setMessage("");

    document.getElementById("report")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  // Cancel editing
  function cancelEdit() {
    setEditingId(null);
    setName("");
    setLocation("");
    setStatus("Lost");
    setCategory("Personal");
    setSuggestion("");
    setMessage("");
  }

  // Search and filter
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      `${item.name} ${item.location} ${item.status} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      {/* Navigation */}
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm md:px-12">
        <h1 className="text-2xl font-bold text-indigo-700">
          FindIt 🔎
        </h1>

        <div className="flex flex-wrap items-center gap-4">
          <a href="#items" className="hover:text-indigo-600">
            Explore
          </a>

          <a href="#report" className="hover:text-indigo-600">
            Report Item
          </a>

          <Link
            href="/login"
            className="rounded-lg border border-indigo-600 px-4 py-2 text-indigo-700"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
          >
            Register
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-r from-indigo-700 to-blue-600 px-6 py-20 text-center text-white">
        <p className="mb-4 font-semibold tracking-widest">
          CAMPUS LOST & FOUND PLATFORM
        </p>

        <h2 className="text-4xl font-bold md:text-5xl">
          Lost Something? Found Something?
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-lg text-indigo-100">
          Find your lost belongings and help others recover their valuable items.
        </p>

        <a
          href="#report"
          className="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-bold text-indigo-700 hover:bg-indigo-50"
        >
          Report an Item
        </a>
      </section>

      {/* Statistics */}
      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-5 px-6 py-10 md:grid-cols-3">
        <div className="rounded-xl bg-white p-6 text-center shadow">
          <h3 className="text-3xl font-bold text-indigo-700">
            {items.length}
          </h3>
          <p className="mt-2 text-slate-500">Total Reports</p>
        </div>

        <div className="rounded-xl bg-white p-6 text-center shadow">
          <h3 className="text-3xl font-bold text-red-600">
            {items.filter((item) => item.status === "Lost").length}
          </h3>
          <p className="mt-2 text-slate-500">Lost Items</p>
        </div>

        <div className="rounded-xl bg-white p-6 text-center shadow">
          <h3 className="text-3xl font-bold text-green-600">
            {items.filter((item) => item.status === "Found").length}
          </h3>
          <p className="mt-2 text-slate-500">Found Items</p>
        </div>
      </section>

      {/* Report Form */}
      <section
        id="report"
        className="mx-auto max-w-2xl rounded-2xl bg-white p-7 shadow-lg"
      >
        <h2 className="mb-2 text-2xl font-bold">
          {editingId !== null ? "Edit Item" : "Report an Item"}
        </h2>

        <p className="mb-6 text-slate-500">
          {editingId !== null
            ? "Update the item details."
            : "Enter the details of your lost or found item."}
        </p>

        <form
          onSubmit={editingId !== null ? updateItem : addItem}
          className="space-y-4"
        >
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setSuggestion("");
            }}
            onBlur={() => {
              if (name.trim() && editingId === null) {
                suggestCategory(name);
              }
            }}
            placeholder="Item name"
            required
            className="w-full rounded-lg border p-3 outline-indigo-500"
          />

          {suggestionLoading && (
            <p className="text-sm text-indigo-600">
              AI is suggesting a category...
            </p>
          )}

          {suggestion && (
            <div className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">
              Suggested category: <strong>{suggestion}</strong>

              <button
                type="button"
                onClick={() => setCategory(suggestion)}
                className="ml-3 font-bold underline"
              >
                Apply
              </button>
            </div>
          )}

          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Library, Canteen)"
            required
            className="w-full rounded-lg border p-3 outline-indigo-500"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border p-3"
          >
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border p-3"
          >
            <option>Personal</option>
            <option>Electronics</option>
            <option>Accessories</option>
            <option>Books</option>
            <option>Clothing</option>
            <option>Other</option>
          </select>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {editingId !== null
              ? "Update Item"
              : submitting
              ? "Submitting..."
              : "Submit Report"}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={cancelEdit}
              className="w-full rounded-lg border border-slate-300 p-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel Edit
            </button>
          )}
        </form>

        {message && (
          <p className="mt-4 text-center text-sm text-indigo-700">
            {message}
          </p>
        )}
      </section>

      {/* Explore Items */}
      <section id="items" className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="mb-2 text-3xl font-bold">
          Explore Reported Items
        </h2>

        <p className="mb-6 text-slate-500">
          Search for lost and found belongings.
        </p>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search item or location..."
          className="mb-5 w-full rounded-lg border bg-white p-3"
        />

        <div className="mb-7 flex flex-wrap gap-3">
          {["All", "Lost", "Found"].map((value) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-lg px-5 py-2 ${
                filter === value
                  ? "bg-indigo-600 text-white"
                  : "border bg-white text-indigo-700"
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-slate-500">Loading items...</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onEdit={startEdit}
                onDelete={deleteItem}
              />
            ))}

            {filteredItems.length === 0 && (
              <p className="text-slate-500">
                No matching items found.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 p-8 text-center text-white">
        <h2 className="text-xl font-bold">FindIt 🔎</h2>

        <p className="mt-2 text-slate-400">
          Helping our campus community reconnect with lost belongings.
        </p>

        <p className="mt-4 text-sm text-slate-500">
          © 2026 FindIt. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
