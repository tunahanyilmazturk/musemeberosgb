import type { ComponentProps } from "react";

import * as LabelPrimitive from "@radix-ui/react-label";

import { cn } from "@/lib/utils";

function Label({
  className,
  ...props
}: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      className={cn(
        "text-sm font-medium leading-none text-neutral-900 dark:text-neutral-100",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
