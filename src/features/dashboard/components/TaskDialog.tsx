import { useState } from "react";
import { ModalShell } from "@/components/layout/ModalShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Task } from "../data/dashboard-data";

export function TaskDialog({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (task: Task) => void;
}) {
  const [title, setTitle] = useState("");
  return (
    <ModalShell title="Yeni Görev" onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) return;
          onAdd({
            id: Date.now(),
            done: false,
            title: title.trim(),
            meta: "",
            when: "Planlandı",
          });
          onClose();
        }}
      >
        <label className="block text-sm">
          Görev başlığı
          <Input
            autoFocus
            required
            maxLength={120}
            className="mt-2"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Vazgeç
          </Button>
          <Button type="submit" disabled={!title.trim()}>
            Görevi ekle
          </Button>
        </div>
      </form>
    </ModalShell>
  );
}
