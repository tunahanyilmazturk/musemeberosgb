import { useState, type ReactNode } from "react";

import { Check, Pencil, Plus, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { settingsInputClass } from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

export function CategoryManager({
  title,
  description,
  icon,
  categories,
  counts,
  addPlaceholder,
  onSave,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  categories: string[];
  counts?: Record<string, number>;
  addPlaceholder: string;
  onSave: (next: string[]) => void;
}) {
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  function normalize(value: string): string {
    return value.trim().toLocaleLowerCase("tr-TR");
  }

  function validate(value: string, exclude?: string): string | null {
    const trimmed = value.trim();
    if (trimmed === "") {
      return "Kategori adı boş olamaz.";
    }
    const duplicate = categories.some(
      (category) =>
        category !== exclude && normalize(category) === normalize(trimmed),
    );
    return duplicate ? "Bu kategori zaten listede var." : null;
  }

  function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    const validationError = validate(newName);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onSave([...categories, newName.trim()]);
    setNewName("");
  }

  function startEdit(category: string) {
    setEditing(category);
    setEditValue(category);
    setError(null);
  }

  function saveEdit() {
    if (editing === null) {
      return;
    }
    const validationError = validate(editValue, editing);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onSave(
      categories.map((category) =>
        category === editing ? editValue.trim() : category,
      ),
    );
    setEditing(null);
  }

  function handleDelete(category: string) {
    if (deleting !== category) {
      setDeleting(category);
      window.setTimeout(() => setDeleting(null), 4000);
      return;
    }
    onSave(categories.filter((entry) => entry !== category));
    setDeleting(null);
  }

  return (
    <section className="rounded-2xl border border-neutral-200 p-4 dark:border-white/10">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {icon}
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-tight">{title}</h3>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        </div>
        <span className="ml-auto rounded-full bg-blue-600/10 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-400/15 dark:text-blue-300">
          {categories.length} kayıt
        </span>
      </div>

      <form onSubmit={handleAdd} className="mt-3 flex gap-2">
        <Input
          value={newName}
          onChange={(event) => {
            setNewName(event.target.value);
            setError(null);
          }}
          placeholder={addPlaceholder}
          aria-label={`Yeni ${title.toLocaleLowerCase("tr-TR")} ekle`}
          className={cn(settingsInputClass, "h-9 flex-1")}
        />
        <Button
          type="submit"
          disabled={!newName.trim()}
          className="h-9 shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50"
        >
          <Plus className="size-4" />
          Ekle
        </Button>
      </form>
      {error ? (
        <p className="mt-1.5 text-xs text-red-600 dark:text-red-300">{error}</p>
      ) : null}

      <ul className="mt-3 divide-y divide-neutral-100 dark:divide-white/5">
        {categories.map((category) => {
          const isEditing = editing === category;
          const isDeleting = deleting === category;
          const usage = counts?.[category];
          return (
            <li key={category} className="flex items-center gap-2 py-2">
              {isEditing ? (
                <>
                  <Input
                    autoFocus
                    value={editValue}
                    onChange={(event) => {
                      setEditValue(event.target.value);
                      setError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        saveEdit();
                      }
                      if (event.key === "Escape") {
                        setEditing(null);
                      }
                    }}
                    aria-label={`${category} kategorisini düzenle`}
                    className={cn(settingsInputClass, "h-8 flex-1 text-[13px]")}
                  />
                  <button
                    type="button"
                    onClick={saveEdit}
                    aria-label="Değişikliği kaydet"
                    title="Kaydet"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-700 transition hover:bg-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:text-blue-300"
                  >
                    <Check className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    aria-label="Düzenlemeyi iptal et"
                    title="İptal"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                </>
              ) : (
                <>
                  <span
                    className="min-w-0 flex-1 truncate text-[13px] font-medium"
                    title={category}
                  >
                    {category}
                  </span>
                  {usage !== undefined ? (
                    <span className="shrink-0 text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
                      {usage} kayıt
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    aria-label={`${category} kategorisini düzenle`}
                    title="Düzenle"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-blue-600/10 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:hover:text-blue-300"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(category)}
                    disabled={categories.length <= 1}
                    aria-label={`${category} kategorisini sil`}
                    title={
                      categories.length <= 1 ? "Son kategori silinemez" : "Sil"
                    }
                    className={cn(
                      "flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-40",
                      isDeleting
                        ? "bg-red-600 text-white shadow-md shadow-red-600/25"
                        : "text-neutral-400 hover:bg-red-600/10 hover:text-red-600 dark:hover:text-red-300",
                    )}
                  >
                    <Trash2 className="size-3.5" />
                    {isDeleting ? "Emin misiniz?" : null}
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-2 text-[11px] leading-4 text-neutral-400 dark:text-neutral-500">
        Kategoriyi silmek mevcut kayıtları silmez; kayıtlar eski kategori adıyla
        kalır.
      </p>
    </section>
  );
}
