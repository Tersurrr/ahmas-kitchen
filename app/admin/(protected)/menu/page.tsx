"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { readAdminCache, writeAdminCache, useBodyScrollLock, useScrollMemory } from "@/lib/admin-ui";
import type { Category, MenuItem } from "@/lib/types";
import { formatCurrency } from "@/lib/whatsapp";
import { Plus, Pencil, Trash2, X, UploadCloud } from "lucide-react";
import { WEEK_DAYS, formatAvailability, normalizeDays } from "@/lib/availability";
import { IMAGE_INPUT_ACCEPT, prepareImageForUpload, safeStorageName } from "@/lib/client-media";

type OptionFormRow = {
  id?: string; // present when this option already exists in the DB
  name: string;
  price: string;
  is_default: boolean;
};

type FormState = {
  id?: string;
  name: string;
  description: string;
  ingredients: string;
  price: string;
  category_id: string;
  is_featured: boolean;
  is_available: boolean;
  available_days: number[];
  available_time: string;
  images: string[]; // existing image URLs
  options: OptionFormRow[];
};

const emptyForm: FormState = {
  name: "",
  description: "",
  ingredients: "",
  price: "",
  category_id: "",
  is_featured: false,
  is_available: true,
  available_days: [],
  available_time: "",
  images: [],
  options: [],
};

type MenuCache = { items: MenuItem[]; categories: Category[]; availabilityReady: boolean };

export default function AdminMenuPage() {
  const cached = readAdminCache<MenuCache>("menu");
  const [items, setItems] = useState<MenuItem[]>(cached?.items ?? []);
  const [categories, setCategories] = useState<Category[]>(cached?.categories ?? []);
  const [loading, setLoading] = useState(!cached);
  const [notice, setNotice] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [unsavedPhotos, setUnsavedPhotos] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  // False until the database has the day/time columns (migration 20261222120000).
  const [availabilityReady, setAvailabilityReady] = useState(cached?.availabilityReady ?? false);

  const supabase = useMemo(() => createClient(), []);

  // Refreshes quietly: the list stays on screen, so saving never jumps the page to the top.
  const load = useCallback(async () => {
    const [itemsRes, categoriesRes, availabilityRes] = await Promise.all([
      supabase
        .from("menu_items")
        .select("*, menu_images(*), menu_item_options(*)")
        .order("sort_order")
        .order("sort_order", { ascending: true, referencedTable: "menu_item_options" }),
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("menu_items").select("available_days").limit(1),
    ]);
    const next: MenuCache = {
      items: (itemsRes.data as unknown as MenuItem[]) || [],
      categories: (categoriesRes.data as Category[]) || [],
      availabilityReady: !availabilityRes.error,
    };
    writeAdminCache("menu", next);
    setAvailabilityReady(next.availabilityReady);
    setItems(next.items);
    setCategories(next.categories);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void load();
  }, [load]);

  useScrollMemory("menu", !loading);
  useBodyScrollLock(formOpen);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);

  function openNew() {
    setForm(emptyForm);
    setError("");
    setUnsavedPhotos(false);
    setFormOpen(true);
  }

  function openEdit(item: MenuItem) {
    setForm({
      id: item.id,
      name: item.name,
      description: item.description || "",
      ingredients: item.ingredients || "",
      price: String(item.price),
      category_id: item.category_id || "",
      is_featured: item.is_featured,
      is_available: item.is_available,
      available_days: normalizeDays(item.available_days),
      available_time: item.available_time || "",
      images: item.menu_images?.map((i) => i.url) || [],
      options: (item.menu_item_options || [])
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((o) => ({ id: o.id, name: o.name, price: String(o.price), is_default: o.is_default })),
    });
    setError("");
    setUnsavedPhotos(false);
    setFormOpen(true);
  }

  function toggleDay(day: number) {
    setForm((f) => ({
      ...f,
      available_days: f.available_days.includes(day)
        ? f.available_days.filter((d) => d !== day)
        : normalizeDays([...f.available_days, day]),
    }));
  }

  function addOption() {
    setForm((f) => ({
      ...f,
      options: [...f.options, { name: "", price: "", is_default: f.options.length === 0 }],
    }));
  }

  function updateOption(index: number, patch: Partial<OptionFormRow>) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, i) => (i === index ? { ...o, ...patch } : o)),
    }));
  }

  function removeOption(index: number) {
    setForm((f) => {
      const options = f.options.filter((_, i) => i !== index);
      // Keep exactly one default when possible.
      if (options.length > 0 && !options.some((o) => o.is_default)) {
        options[0] = { ...options[0], is_default: true };
      }
      return { ...f, options };
    });
  }

  function setDefaultOption(index: number) {
    setForm((f) => ({
      ...f,
      options: f.options.map((o, i) => ({ ...o, is_default: i === index })),
    }));
  }

  function moveOption(index: number, direction: -1 | 1) {
    setForm((f) => {
      const target = index + direction;
      if (target < 0 || target >= f.options.length) return f;
      const options = f.options.slice();
      [options[index], options[target]] = [options[target], options[index]];
      return { ...f, options };
    });
  }

  async function handleImageUpload(files: File[]) {
    if (files.length === 0) return;
    setUploading(true);
    setError("");
    const uploaded: string[] = [];
    const problems: string[] = [];

    for (const [index, file] of files.entries()) {
      const counter = files.length > 1 ? ` ${index + 1} of ${files.length}` : "";
      setUploadStatus(`Preparing photo${counter}…`);
      let prepared: File;
      try {
        // Converts iPhone (HEIC) photos and shrinks large ones; its errors explain what to do.
        prepared = await prepareImageForUpload(file);
      } catch (err) {
        problems.push(`${file.name}: ${err instanceof Error ? err.message : "This photo couldn't be used."}`);
        continue;
      }

      setUploadStatus(`Uploading photo${counter}…`);
      const path = `${Date.now()}-${crypto.randomUUID()}-${safeStorageName(prepared.name)}`;
      try {
        const { error: uploadError } = await supabase.storage.from("menu-images").upload(path, prepared, {
          cacheControl: "31536000",
          contentType: prepared.type,
          upsert: false,
        });
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("menu-images").getPublicUrl(path);
        uploaded.push(data.publicUrl);
      } catch (err) {
        const reason = err instanceof Error && err.message ? ` (${err.message})` : "";
        problems.push(
          `${file.name}: the upload didn't go through${reason}. Check your internet connection, or sign out and back in, then try again.`
        );
      }
    }

    if (uploaded.length > 0) {
      setForm((f) => ({ ...f, images: [...f.images, ...uploaded] }));
      setUnsavedPhotos(true);
    }
    if (problems.length > 0) {
      setError(problems.join("\n"));
    }
    setUploadStatus("");
    setUploading(false);
  }

  function removeImage(url: string) {
    setForm((f) => ({ ...f, images: f.images.filter((i) => i !== url) }));
  }

  async function handleSave() {
    if (!form.name.trim()) {
      setError("Please enter a name for this item.");
      return;
    }
    const itemPrice = Number(form.price);
    // Dishes still waiting for a confirmed price are stored at $0. They can be saved with the
    // price left at $0 (for example to add a photo); a new or changed price must be above zero.
    const savedPrice = items.find((i) => i.id === form.id)?.price;
    const keepsUnsetPrice = form.id !== undefined && Number(savedPrice) === 0 && itemPrice === 0;
    if (!Number.isFinite(itemPrice) || (itemPrice <= 0 && !keepsUnsetPrice) || itemPrice > 1_000_000) {
      setError("Please enter a valid price greater than zero.");
      return;
    }
    if (uploading) {
      setError("Please wait for the image upload to finish before saving.");
      return;
    }
    const cleanedOptions = form.options
      .map((o) => ({ ...o, name: o.name.trim() }))
      .filter((o) => o.name || o.price);
    if (
      cleanedOptions.some((o) => {
        const price = Number(o.price);
        return !o.name || !Number.isFinite(price) || price <= 0 || price > 1_000_000;
      })
    ) {
      setError("Each option needs a name and a valid price.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        name: form.name,
        description: form.description || null,
        ingredients: form.ingredients || null,
        price: itemPrice,
        category_id: form.category_id || null,
        is_featured: form.is_featured,
        is_available: form.is_available,
        ...(availabilityReady
          ? {
              available_days: normalizeDays(form.available_days),
              available_time: form.available_time.trim() || null,
            }
          : {}),
      };

      let itemId = form.id;

      if (itemId) {
        const { error: updateError } = await supabase.from("menu_items").update(payload).eq("id", itemId);
        if (updateError) throw updateError;
        const { error: deleteImagesError } = await supabase
          .from("menu_images")
          .delete()
          .eq("menu_item_id", itemId);
        if (deleteImagesError) throw deleteImagesError;
      } else {
        const { data, error: insertError } = await supabase
          .from("menu_items")
          .insert({ ...payload, sort_order: items.length + 1 })
          .select()
          .single();
        if (insertError) throw insertError;
        itemId = data?.id;
      }

      if (itemId && form.images.length > 0) {
        const { error: imagesError } = await supabase.from("menu_images").insert(
          form.images.map((url, i) => ({ menu_item_id: itemId, url, sort_order: i }))
        );
        if (imagesError) throw imagesError;
      }

      if (itemId) {
        const { error: deleteOptionsError } = await supabase
          .from("menu_item_options")
          .delete()
          .eq("menu_item_id", itemId);
        if (deleteOptionsError) throw deleteOptionsError;

        if (cleanedOptions.length > 0) {
          const hasDefault = cleanedOptions.some((o) => o.is_default);
          const { error: optionsError } = await supabase.from("menu_item_options").insert(
            cleanedOptions.map((o, i) => ({
              menu_item_id: itemId,
              name: o.name,
              price: Number(o.price),
              sort_order: i,
              is_default: hasDefault ? o.is_default : i === 0,
            }))
          );
          if (optionsError) throw optionsError;
        }
      }

      setFormOpen(false);
      setUnsavedPhotos(false);
      setNotice(`Saved ${form.name.trim() || "the item"}. The website shows the change right away.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while saving. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this menu item?")) return;
    const previous = items;
    setItems((its) => its.filter((i) => i.id !== id));
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) {
      setItems(previous);
      alert("Couldn't delete this item. Please try again.");
    }
  }

  async function toggleAvailable(item: MenuItem) {
    const previous = items;
    setItems((its) =>
      its.map((i) => (i.id === item.id ? { ...i, is_available: !i.is_available } : i))
    );
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: !item.is_available })
      .eq("id", item.id);
    if (error) {
      setItems(previous);
      alert("Couldn't update availability. Please try again.");
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-bold text-primary">Menu Items</h1>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-semibold hover:bg-primary-dark transition-colors"
        >
          <Plus size={16} /> Add Item
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p className="text-sm text-on-surface-variant">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-on-surface-variant">No menu items yet.</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-soft overflow-hidden">
              <div className="relative aspect-video bg-surface-container-high">
                {item.menu_images?.[0] && (
                  <Image src={item.menu_images[0].url} alt={`Menu photo of ${item.name}`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover" />
                )}
                {!item.is_available && (
                  <span className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                    Unavailable
                  </span>
                )}
                {item.is_featured && (
                  <span className="absolute top-2 right-2 bg-secondary text-on-secondary text-xs px-2 py-1 rounded">
                    Featured
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-primary">{item.name}</h2>
                  <span className="text-sm font-semibold">
                    {formatCurrency(
                      item.menu_item_options && item.menu_item_options.length > 0
                        ? (item.menu_item_options.find((o) => o.is_default) || item.menu_item_options[0]).price
                        : item.price
                    )}
                  </span>
                </div>
                {item.menu_item_options && item.menu_item_options.length > 0 && (
                  <p className="text-[11px] font-medium text-secondary mt-0.5">
                    {item.menu_item_options.length} option{item.menu_item_options.length > 1 ? "s" : ""}
                  </p>
                )}
                {formatAvailability(item) && (
                  <p className="text-[11px] font-medium text-on-secondary-container mt-0.5">{formatAvailability(item)}</p>
                )}
                <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">{item.description}</p>
                <div className="flex items-center justify-between mt-4">
                  <button
                    onClick={() => toggleAvailable(item)}
                    className="text-xs font-medium text-secondary hover:underline"
                  >
                    Mark {item.is_available ? "Unavailable" : "Available"}
                  </button>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`} className="p-2 hover:bg-surface-container-low rounded-lg text-on-surface-variant">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-600">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-[60] mx-auto max-w-md rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-on-primary shadow-modal"
        >
          {notice}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 overscroll-contain flex items-center justify-center px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-modal w-full max-w-lg p-6 my-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-primary">{form.id ? "Edit Item" : "New Item"}</h2>
              <button onClick={() => setFormOpen(false)}><X size={18} /></button>
            </div>

            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Item name"
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description"
                rows={2}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <textarea
                value={form.ingredients}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                placeholder="Ingredients (optional)"
                rows={2}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                    {form.options.length > 0 ? "Price (options set it)" : "Price ($)"}
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0.00"
                    className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                    Category
                  </span>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                </label>
              </div>

              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.is_available}
                    onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                  />
                  Available
                </label>
              </div>

              <fieldset disabled={!availabilityReady} className="disabled:opacity-60">
                <legend className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant mb-2">
                  Days we cook this
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {WEEK_DAYS.map((day) => {
                    const selected = form.available_days.includes(day.value);
                    return (
                      <button
                        key={day.value}
                        type="button"
                        aria-pressed={selected}
                        aria-label={day.long}
                        onClick={() => toggleDay(day.value)}
                        className={`min-w-[2.75rem] rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          selected
                            ? "border-primary bg-primary text-on-primary"
                            : "border-outline-variant bg-white text-on-surface-variant hover:bg-surface-container-low"
                        }`}
                      >
                        {day.short}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        available_days: f.available_days.length === 7 ? [] : WEEK_DAYS.map((d) => d.value),
                      }))
                    }
                    className="px-2 text-xs font-semibold text-secondary hover:underline"
                  >
                    {form.available_days.length === 7 ? "Clear" : "Every day"}
                  </button>
                </div>
                <input
                  value={form.available_time}
                  onChange={(e) => setForm({ ...form, available_time: e.target.value })}
                  maxLength={60}
                  placeholder="Time (optional), e.g. 8–11 AM"
                  className="mt-2 w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
                <p className="mt-1.5 text-xs text-on-surface-variant">
                  {!availabilityReady
                    ? "Days can be set once the website's database update is done."
                    : formatAvailability(form)
                      ? <>Customers see: <span className="font-semibold text-on-secondary-container">{formatAvailability(form)}</span></>
                      : "Leave empty to show no days."}
                </p>
              </fieldset>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant block">
                    Options {form.options.length > 0 && <span className="text-secondary">(shopper must pick one)</span>}
                  </label>
                  <button
                    type="button"
                    onClick={addOption}
                    className="flex items-center gap-1 text-xs font-semibold text-secondary hover:underline"
                  >
                    <Plus size={13} /> Add option
                  </button>
                </div>

                {form.options.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">
                    No options yet — the price field above is used as-is (e.g. Small, Large, Half Tray, Full Tray).
                  </p>
                ) : (
                  <div className="space-y-2">
                    {form.options.map((option, i) => (
                      <div key={option.id ?? `new-${i}`} className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5 shrink-0" title="Default option shown on the product card">
                          <input
                            type="radio"
                            name="default-option"
                            checked={option.is_default}
                            onChange={() => setDefaultOption(i)}
                          />
                          <span className="text-[10px] uppercase font-semibold text-on-surface-variant">Default</span>
                        </label>
                        <input
                          value={option.name}
                          onChange={(e) => updateOption(i, { name: e.target.value })}
                          placeholder="Option name (e.g. Large)"
                          className="flex-1 min-w-0 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={option.price}
                          onChange={(e) => updateOption(i, { price: e.target.value })}
                          placeholder="Price"
                          className="w-24 shrink-0 rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                        />
                        <div className="flex shrink-0">
                          <button
                            type="button"
                            onClick={() => moveOption(i, -1)}
                            disabled={i === 0}
                            aria-label="Move option up"
                            className="p-1.5 hover:bg-surface-container-low rounded-lg text-on-surface-variant disabled:opacity-30"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveOption(i, 1)}
                            disabled={i === form.options.length - 1}
                            aria-label="Move option down"
                            className="p-1.5 hover:bg-surface-container-low rounded-lg text-on-surface-variant disabled:opacity-30"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeOption(i)}
                            aria-label="Remove option"
                            className="p-1.5 hover:bg-red-50 rounded-lg text-red-600"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant mb-2 block">
                  Images
                </label>
                <div className="flex flex-wrap gap-3 mb-3">
                  {form.images.map((url, index) => (
                    <div key={url} className="relative w-20 h-20 rounded-lg overflow-hidden border border-outline-variant/30">
                      <Image src={url} alt={`Preview of uploaded menu image ${index + 1}`} fill sizes="80px" className="object-cover" />
                      <button
                        onClick={() => removeImage(url)}
                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="flex items-center gap-2 justify-center border-2 border-dashed border-outline-variant rounded-lg py-4 cursor-pointer hover:bg-surface-container-low transition-colors text-sm text-on-surface-variant">
                  <UploadCloud size={16} />
                  {uploading ? uploadStatus || "Uploading…" : "Upload images"}
                  <input
                    type="file"
                    accept={IMAGE_INPUT_ACCEPT}
                    multiple
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      // Clear the picker so choosing the same photo again (after an error) still works.
                      e.target.value = "";
                      void handleImageUpload(files);
                    }}
                  />
                </label>
                {unsavedPhotos && !uploading && (
                  <p className="mt-2 text-xs text-on-surface-variant">
                    Photo added. Press Save Item to put it on the menu.
                  </p>
                )}
              </div>
            </div>

            {error && (
              <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 whitespace-pre-line">{error}</p>
            )}

            <button
              onClick={handleSave}
              disabled={saving || uploading}
              className="w-full mt-3 py-3 rounded-lg bg-primary text-on-primary font-semibold hover:bg-primary-dark transition-colors disabled:opacity-60"
            >
              {saving ? "Saving…" : uploading ? "Waiting for upload…" : "Save Item"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
