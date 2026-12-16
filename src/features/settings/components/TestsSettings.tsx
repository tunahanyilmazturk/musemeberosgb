import { useMemo, useState } from "react";

import { FlaskConical } from "lucide-react";
import { toast } from "sonner";

import { CategoryManager } from "@/features/settings/components/CategoryManager";
import {
  loadTestCategories,
  loadTests,
  saveTestCategories,
} from "@/features/tests/data/tests-data";

export function TestsSettings() {
  const [categories, setCategories] = useState(loadTestCategories);
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    loadTests().forEach((test) => {
      counts[test.category] = (counts[test.category] ?? 0) + 1;
    });
    return counts;
  }, []);

  function handleCategoriesSave(next: string[]) {
    setCategories(next);
    saveTestCategories(next);
    toast.success("Test kategorileri güncellendi");
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Test Ayarları</h2>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Test kataloğunun kategori düzenini yönetin.
      </p>

      <CategoryManager
        title="Test Kategorileri"
        description="Test formlarında ve teklif/tarama sihirbazlarında kullanılan kategoriler"
        icon={<FlaskConical className="size-4" />}
        categories={categories}
        counts={categoryCounts}
        addPlaceholder="Yeni kategori adı"
        onSave={handleCategoriesSave}
      />

      <p className="mt-4 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
        Kategori eklemek, düzenlemek veya silmek Testler kataloğunu ve teklif
        ile tarama oluşturma sihirbazlarındaki kategori filtrelerini etkiler.
        Silinen kategoriye ait testler katalogda kalır; kategori adları
        formlarda düzenlenebilir.
      </p>
    </div>
  );
}
