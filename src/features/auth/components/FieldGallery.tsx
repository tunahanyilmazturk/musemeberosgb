import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import hearing from "@/assets/audiometry.webp";
import clinic from "@/assets/mobile-clinic.webp";
import planning from "@/assets/site-planning.webp";

const scenes = [
  {
    image: hearing,
    title: "İşitme taraması",
    alt: "Mobil klinikte bir sağlık çalışanı, işitme testi için çalışanın kulaklığını ayarlıyor.",
  },
  {
    image: clinic,
    title: "Mobil sağlık ekibi",
    alt: "Ekip, cihazlarıyla birlikte fabrika sahasındaki mobil sağlık aracına gidiyor.",
  },
  {
    image: planning,
    title: "Saha planlaması",
    alt: "İşyeri hekimi ve saha sorumlusu tablette tarama planını inceliyor.",
  },
];

export function FieldGallery() {
  const [current, setCurrent] = useState(0);
  function change(direction: number) {
    setCurrent((index) => (index + scenes.length + direction) % scenes.length);
  }
  return (
    <section
      className="field-gallery"
      aria-label="Mobil sağlık taramalarından temsili sahneler"
    >
      <div className="field-photos">
        {scenes.map(({ image, title, alt }, index) => (
          <img
            key={title}
            src={image}
            alt={alt}
            aria-hidden={current !== index}
            fetchPriority={index === 0 ? "high" : "low"}
          />
        ))}
      </div>
      <div className="field-controls">
        <div className="field-caption" aria-live="polite" aria-atomic="true">
          <div
            className="flex items-center gap-2.5 font-mono text-xs tracking-wider"
            aria-hidden="true"
          >
            0{current + 1}
            <span className="flex w-24 gap-1">
              {scenes.map((scene, index) => (
                <span
                  key={scene.title}
                  className={`h-0.5 flex-1 rounded-full transition-colors ${current === index ? "bg-white" : "bg-white/30"}`}
                />
              ))}
            </span>
            0{scenes.length}
          </div>
          <p className="mt-1.5 text-xl font-semibold tracking-tight">
            {scenes[current].title}
          </p>
        </div>
        <button
          type="button"
          className="field-control"
          onClick={() => change(-1)}
          aria-label="Önceki görsel"
        >
          <ArrowLeft size={19} />
        </button>
        <button
          type="button"
          className="field-control"
          onClick={() => change(1)}
          aria-label="Sonraki görsel"
        >
          <ArrowRight size={19} />
        </button>
      </div>
    </section>
  );
}
