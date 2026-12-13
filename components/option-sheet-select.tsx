"use client"

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { EnumOption } from "@/types/enums-options"
import { cn } from "cn"
import { ChevronDownIcon } from "lucide-react"
import { ReactNode, useState } from "react"

interface OptionSheetSelectProps<T extends number> {
  value: T
  // Every option, in display order; only the current one and `targets` show.
  options: EnumOption<T>[]
  targets: T[]
  onChange: (newValue: T) => Promise<unknown>
  title: string
  description: string
  disabled?: boolean
  triggerClassName?: string
  "aria-label"?: string
  // Optional mark drawn before each option label (e.g. a progress bar).
  renderMark?: (value: T) => ReactNode
}

// Touch-friendly picker for phones: a bottom sheet with 52px rows instead of
// a small dropdown. Controlled by `value`, like StatusSelect.
const OptionSheetSelect = <T extends number>({
  value,
  options,
  targets,
  onChange,
  title,
  description,
  disabled = false,
  triggerClassName,
  "aria-label": ariaLabel,
  renderMark,
}: OptionSheetSelectProps<T>) => {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const shown = options.filter(
    (o) => o.value === value || targets.includes(o.value)
  )
  const currentLabel = options.find((o) => o.value === value)?.label ?? value
  const isDisabled = disabled || isPending || targets.length === 0

  const pick = async (next: T) => {
    setOpen(false)
    if (next === value) return
    setIsPending(true)
    try {
      await onChange(next)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        disabled={isDisabled}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex h-11 items-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default",
          triggerClassName
        )}
      >
        <span className="truncate">{currentLabel}</span>
        {!isDisabled && <ChevronDownIcon aria-hidden className="size-3.5" />}
      </SheetTrigger>

      <SheetContent side="bottom" showCloseButton={false} className="pb-6">
        <SheetHeader>
          <SheetDescription className="font-mono text-xs tracking-wider uppercase">
            {description}
          </SheetDescription>
          <SheetTitle className="text-[22px] font-semibold tracking-[-0.03em]">
            {title}
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col px-4">
          {shown.map((o) => {
            const current = o.value === value
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={current}
                onClick={() => void pick(o.value)}
                className={cn(
                  "flex h-[52px] items-center justify-between gap-3 border-b border-border px-3 text-left text-base outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  current ? "bg-muted font-semibold" : "hover:bg-muted/50"
                )}
              >
                <span className="flex items-center gap-3">
                  {renderMark?.(o.value)}
                  {o.label}
                </span>
                {current && (
                  <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">
                    Actual
                  </span>
                )}
              </button>
            )
          })}

          <SheetClose className="mt-3 h-12 border border-foreground text-[15px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Cancelar
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default OptionSheetSelect
