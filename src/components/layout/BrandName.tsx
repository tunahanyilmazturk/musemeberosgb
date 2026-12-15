import { cn } from "@/lib/utils";

const letters = [
  { char: "o", hub: false },
  { char: "s", hub: false },
  { char: "g", hub: false },
  { char: "b", hub: false },
  { char: "h", hub: true },
  { char: "u", hub: true },
  { char: "b", hub: true },
];

export function BrandName({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="osgbhub"
      className={cn(
        "inline-flex items-baseline font-bold tracking-tight",
        className,
      )}
    >
      {letters.map((letter, index) => (
        <span
          key={`${letter.char}-${index}`}
          aria-hidden="true"
          className={cn("brand-letter", letter.hub && "brand-hub")}
          style={{ animationDelay: `${index * 55}ms` }}
        >
          {letter.char}
        </span>
      ))}
    </span>
  );
}
