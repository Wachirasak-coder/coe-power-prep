import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const badgeVariants = cva("inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold [&_svg]:size-3.5", {
  variants: {
    variant: {
      default: "bg-navy/8 text-navy dark:bg-white/10 dark:text-white",
      cyan: "bg-cyan-soft text-navy dark:bg-cyan/20 dark:text-cyan",
      navy: "bg-navy text-white",
      alert: "bg-alert/10 text-alert dark:bg-alert/20 dark:text-[#ff8a8f]",
      outline: "border border-navy/15 text-navy dark:border-white/20 dark:text-white/80",
    },
  },
  defaultVariants: { variant: "default" },
});
export function Badge({ className, variant, ...p }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...p} />;
}
