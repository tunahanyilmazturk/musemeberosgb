import { useRef, useState } from "react";

import { Copy, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  coverPlaceholders,
  defaultCoverTemplates,
  renderCoverTemplate,
  type CoverTemplate,
} from "@/features/offers/data/cover-templates-data";
import {
  SettingsField,
  settingsInputClass,
  settingsTextareaClass,
} from "@/features/settings/components/SettingsControls";
import { cn } from "@/lib/utils";

type Draft = {
  label: string;
  description: string;
  body: string;
};

function toDraft(template?: CoverTemplate): Draft {
  return {
    label: template?.label ?? "",
    description: template?.description ?? "",
    body: template?.body ?? "",
  };
}

const starterDraft: Draft = {
  label: "Yeni Şablon",
  description: "Kendi oluşturduğunuz şablon",
  body: `Sayın {firma} Yönetimi,

{firma} için hazırladığımız {tur} teklifi ekte bilgilerinize sunulmuştur.

Teklifimiz {gecerlilik} tarihine kadar geçerlidir.

Saygılarımızla`,
};

const previewContext = {
  companyName: "ABC A.Ş.",
  offerType: "ise-giris" as const,
  employeeCount: 250,
  packageName: "Genel Sağlık Taraması",
  tests: ["PA Akciğer Grafisi", "Odyometri"],
  offerDate: new Date().toISOString().slice(0, 10),
  validUntil: new Date().toISOString().slice(0, 10),
  paymentDays: "30",
  currency: "TRY",
  unitPrice: 850,
  grandTotal: 255000,
};

export function CoverTemplateManager({
  templates,
  onChange,
  onSaved,
}: {
  templates: CoverTemplate[];
  onChange: (next: CoverTemplate[]) => void;
  onSaved?: (template: CoverTemplate) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(
    templates[0]?.id ?? null,
  );
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => toDraft(templates[0]));
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const editingTemplate =
    templates.find((template) => template.id === editingId) ?? null;
  const defaultBody = editingTemplate?.builtin
    ? defaultCoverTemplates.find((template) => template.id === editingId)?.body
    : undefined;
  const canResetToDefault =
    defaultBody !== undefined && draft.body !== defaultBody;

  function selectTemplate(template: CoverTemplate) {
    setEditingId(template.id);
    setIsCreating(false);
    setDraft(toDraft(template));
    setError(null);
    setConfirmDeleteId(null);
  }

  function startCreate() {
    setEditingId(null);
    setIsCreating(true);
    setDraft(starterDraft);
    setError(null);
    setConfirmDeleteId(null);
  }

  function handleSave() {
    const label = draft.label.trim();
    const body = draft.body.trim();
    if (!label) {
      setError("Şablon adı zorunludur.");
      return;
    }
    if (!body) {
      setError("Şablon metni zorunludur.");
      return;
    }

    let saved: CoverTemplate;
    let next: CoverTemplate[];
    if (isCreating || !editingTemplate) {
      saved = {
        id: `custom-${Date.now()}`,
        label,
        description: draft.description.trim(),
        body: draft.body,
      };
      next = [...templates, saved];
    } else {
      saved = {
        ...editingTemplate,
        label,
        description: draft.description.trim(),
        body: draft.body,
      };
      next = templates.map((template) =>
        template.id === saved.id ? saved : template,
      );
    }

    onChange(next);
    onSaved?.(saved);
    setEditingId(saved.id);
    setIsCreating(false);
    setDraft(toDraft(saved));
    setError(null);
    setConfirmDeleteId(null);
    toast.success("Şablon kaydedildi");
  }

  function handleDuplicate() {
    const source = editingTemplate ?? templates[0];
    if (!source) {
      return;
    }
    const copy: CoverTemplate = {
      id: `custom-${Date.now()}`,
      label: `${source.label} (Kopya)`,
      description: source.description,
      body: source.body,
    };
    const next = [...templates, copy];
    onChange(next);
    setEditingId(copy.id);
    setIsCreating(false);
    setDraft(toDraft(copy));
    setError(null);
    setConfirmDeleteId(null);
    toast.success("Şablon kopyalandı");
  }

  function handleDelete(template: CoverTemplate) {
    if (templates.length <= 1) {
      return;
    }
    if (confirmDeleteId !== template.id) {
      setConfirmDeleteId(template.id);
      window.setTimeout(() => {
        setConfirmDeleteId((current) =>
          current === template.id ? null : current,
        );
      }, 3500);
      return;
    }
    const next = templates.filter((item) => item.id !== template.id);
    onChange(next);
    setConfirmDeleteId(null);
    if (editingId === template.id || isCreating) {
      const first = next[0];
      setEditingId(first?.id ?? null);
      setIsCreating(false);
      setDraft(toDraft(first));
    }
    setError(null);
    toast.success("Şablon silindi");
  }

  function insertToken(token: string) {
    const textarea = textareaRef.current;
    if (!textarea) {
      setDraft((current) => ({ ...current, body: current.body + token }));
      return;
    }
    const start = textarea.selectionStart ?? draft.body.length;
    const end = textarea.selectionEnd ?? start;
    const nextBody = draft.body.slice(0, start) + token + draft.body.slice(end);
    setDraft((current) => ({ ...current, body: nextBody }));
    window.requestAnimationFrame(() => {
      textarea.focus();
      const caret = start + token.length;
      textarea.setSelectionRange(caret, caret);
    });
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div className="shrink-0 sm:w-44">
        <div className="flex gap-2 overflow-x-auto pb-1 sm:max-h-[560px] sm:flex-col sm:overflow-y-auto sm:pb-0">
          {templates.map((template) => {
            const isSelected = !isCreating && editingId === template.id;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => selectTemplate(template)}
                aria-pressed={isSelected}
                className={cn(
                  "w-44 shrink-0 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 sm:w-full dark:focus-visible:ring-blue-300/60",
                  isSelected
                    ? "border-blue-600 bg-blue-600/5 ring-2 ring-blue-600/25 dark:border-blue-400 dark:bg-blue-400/10 dark:ring-blue-400/25"
                    : "border-neutral-200 bg-white hover:border-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:hover:border-blue-400/40",
                )}
              >
                <span className="flex items-center gap-1.5">
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">
                    {template.label}
                  </span>
                  {template.builtin ? (
                    <span className="shrink-0 rounded-full bg-neutral-600/10 px-1.5 py-0.5 text-[9px] font-bold text-neutral-500 dark:bg-white/10 dark:text-neutral-300">
                      HAZIR
                    </span>
                  ) : null}
                </span>
                {template.description ? (
                  <span className="mt-0.5 block truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {template.description}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          onClick={startCreate}
          className="mt-2 h-9 w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
        >
          <Plus className="size-4" />
          Yeni Şablon
        </Button>
        {templates.length > 0 ? (
          <p className="mt-2 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
            {templates.length} şablon bulunuyor. Son şablon silinemez.
          </p>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <SettingsField label="Şablon adı" htmlFor="cover-template-label">
            <Input
              id="cover-template-label"
              value={draft.label}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  label: event.target.value,
                }))
              }
              placeholder="Örn: Kurumsal"
              className={settingsInputClass}
            />
          </SettingsField>
          <SettingsField
            label="Açıklama (isteğe bağlı)"
            htmlFor="cover-template-description"
          >
            <Input
              id="cover-template-description"
              value={draft.description}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Kısa açıklama"
              className={settingsInputClass}
            />
          </SettingsField>
        </div>

        <SettingsField label="Şablon metni" htmlFor="cover-template-body">
          <textarea
            ref={textareaRef}
            id="cover-template-body"
            rows={9}
            value={draft.body}
            onChange={(event) =>
              setDraft((current) => ({ ...current, body: event.target.value }))
            }
            placeholder="Önyazı metnini buraya yazın... Yer tutucuları aşağıdaki düğmelerden ekleyebilirsiniz."
            className={cn(settingsTextareaClass, "resize-none leading-6")}
          />
        </SettingsField>

        <div>
          <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            Yer tutucular (tıklayınca imlecin olduğu yere eklenir):
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {coverPlaceholders.map((placeholder) => (
              <button
                key={placeholder.token}
                type="button"
                onClick={() => insertToken(placeholder.token)}
                title={`${placeholder.token} — ${placeholder.label}`}
                className="h-7 rounded-full border border-neutral-300 bg-white px-2.5 font-mono text-[11px] font-medium text-neutral-600 transition hover:border-blue-600/40 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300 dark:hover:text-blue-300"
              >
                {placeholder.token}
                <span className="ml-1 font-sans text-neutral-400">
                  {placeholder.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            Önizleme (örnek bilgilerle)
          </p>
          <div className="mt-1.5 max-h-44 overflow-y-auto whitespace-pre-line rounded-xl bg-neutral-50 p-3.5 text-[13px] leading-6 text-neutral-700 dark:bg-white/5 dark:text-neutral-200">
            {renderCoverTemplate(draft.body, previewContext) ||
              "Metin boş görünüyor."}
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="text-xs font-medium text-red-600 dark:text-red-300"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            onClick={handleSave}
            className="h-9 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500"
          >
            {isCreating ? "Şablonu Oluştur" : "Şablonu Kaydet"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleDuplicate}
            disabled={templates.length === 0}
            className="h-9 rounded-xl px-3.5"
          >
            <Copy className="size-4" />
            Kopyala
          </Button>
          {canResetToDefault ? (
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setDraft((current) => ({ ...current, body: defaultBody }))
              }
              className="h-9 rounded-xl px-3.5"
            >
              <RotateCcw className="size-4" />
              Metni Varsayılana Döndür
            </Button>
          ) : null}
          {editingTemplate ? (
            <button
              type="button"
              onClick={() => handleDelete(editingTemplate)}
              disabled={templates.length <= 1}
              aria-label={`${editingTemplate.label} şablonunu sil`}
              className={cn(
                "ml-auto flex h-9 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-40",
                confirmDeleteId === editingTemplate.id
                  ? "border-red-600 bg-red-600 text-white shadow-lg shadow-red-600/25"
                  : "border-red-300 bg-white text-red-700 hover:bg-red-600/10 dark:border-red-400/40 dark:bg-transparent dark:text-red-300 dark:hover:bg-red-400/10",
              )}
            >
              <Trash2 className="size-4" />
              {confirmDeleteId === editingTemplate.id
                ? "Emin misiniz? Sil"
                : "Şablonu Sil"}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
