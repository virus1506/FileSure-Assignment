import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors", {
  variants: { variant: { default: "border-transparent bg-[#f3e7f6] text-[#873b93]", outline: "border-stone-200 text-stone-600", amber: "border-transparent bg-amber-50 text-amber-800", rose: "border-transparent bg-rose-50 text-rose-800", blue: "border-transparent bg-sky-50 text-sky-800" } },
  defaultVariants: { variant: "default" },
});
export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}
export function Badge({ className, variant, ...props }: BadgeProps) { return <div className={cn(badgeVariants({ variant }), className)} {...props} />; }
