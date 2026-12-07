import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-semibold transition-all duration-200 focus-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-navy text-white shadow-soft hover:bg-navy-2 hover:shadow-glow dark:bg-cyan dark:text-navy dark:hover:bg-cyan/90",
        cyan: "bg-cyan text-navy shadow-glow hover:brightness-105",
        outline: "border-2 border-navy/15 bg-white/70 text-navy hover:border-cyan hover:bg-white dark:border-white/20 dark:bg-white/5 dark:text-white dark:hover:border-cyan",
        ghost: "text-navy hover:bg-navy/5 dark:text-white dark:hover:bg-white/10",
        danger: "bg-alert text-white hover:brightness-110",
      },
      size: {
        default: "h-12 px-5 text-base",
        sm: "h-10 px-4 text-sm",
        lg: "h-14 px-7 text-lg",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean; }

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = "Button";
export { Button, buttonVariants };
