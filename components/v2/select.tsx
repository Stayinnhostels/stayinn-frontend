"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type V2Option = { value: string; label: string; hint?: string; disabled?: boolean };

/**
 * V2 dropdown (replaces the native OS select menu). Pass the trigger as `children`;
 * it must be a single focusable element (button/label wrapper rendered as button).
 */
export function V2Select({
  value,
  options,
  onChange,
  children,
  align = "start",
  title,
  className,
  minWidth = "trigger",
}: {
  value: string;
  options: V2Option[];
  onChange: (value: string) => void;
  children: ReactNode;
  align?: "start" | "end" | "center";
  title?: string;
  className?: string;
  minWidth?: "trigger" | number;
}) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={8}
          collisionPadding={12}
          style={{
            minWidth: minWidth === "trigger" ? "var(--radix-dropdown-menu-trigger-width)" : minWidth,
            maxHeight: "min(360px, var(--radix-dropdown-menu-content-available-height))",
          }}
          className={cn(
            "v2 z-[90] overflow-y-auto rounded-[20px] border border-line bg-white p-1.5 shadow-[0_24px_60px_-12px_rgba(8,10,13,0.22)] outline-none",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
            className,
          )}
        >
          {title ? <DropdownMenu.Label className="v2-eyebrow px-3.5 pt-2 pb-1.5 text-[11px] text-ink-500">{title}</DropdownMenu.Label> : null}
          <DropdownMenu.RadioGroup value={value} onValueChange={onChange}>
            {options.map((o) => (
              <DropdownMenu.RadioItem
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className={cn(
                  "group flex cursor-pointer items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-[14px] font-medium text-ink-800 outline-none select-none",
                  "data-[highlighted]:bg-cloud data-[state=checked]:bg-sky data-[state=checked]:text-ink-950",
                  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{o.label}</span>
                  {o.hint ? <span className="truncate text-[12px] font-normal text-ink-500">{o.hint}</span> : null}
                </span>
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-white opacity-0 transition-opacity group-data-[state=checked]:opacity-100">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
