import type * as React from "react";
import { cn } from "@/lib/utils";
import { type ButtonVariantProps, buttonVariants } from "./button-variants";

/** 버튼 모양의 링크. 바깥 주소는 새 탭으로 연다. */
export function ButtonLink({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"a"> & ButtonVariantProps) {
  return (
    <a
      data-slot="button"
      target="_blank"
      rel="noreferrer"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
