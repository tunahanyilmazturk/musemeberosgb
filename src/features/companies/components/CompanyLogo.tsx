import {
  companyAvatarGradients,
  companyInitials,
} from "@/features/companies/data/companies-data";
import { cn } from "@/lib/utils";

export function CompanyLogo({
  name,
  logo,
  index = 0,
  className,
  textClassName,
}: {
  name: string;
  logo?: string;
  index?: number;
  className?: string;
  textClassName?: string;
}) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br text-white shadow-md shadow-blue-600/20",
        companyAvatarGradients[index % companyAvatarGradients.length],
        className ?? "size-11",
        textClassName ?? "text-sm font-bold",
      )}
      aria-hidden="true"
    >
      {logo ? (
        <img
          src={logo}
          alt={`${name} logosu`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        companyInitials(name)
      )}
    </span>
  );
}
