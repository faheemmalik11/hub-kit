import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

import { cn } from "../../lib/class-names";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "../../ui/sheet";
import { FilterFieldsGroup, type FilterFieldsGroupProps } from "./FilterFieldsGroup";
import { englishFilterGroupLabels, type FilterGroupLabels } from "./labels";

export interface FilterFieldsPopoverLabels extends FilterGroupLabels {
  button: string;
  title: string;
}

export const englishFilterFieldsPopoverLabels: FilterFieldsPopoverLabels = {
  ...englishFilterGroupLabels,
  button: "Filters",
  title: "Filters",
};

export interface FilterFieldsPopoverProps
  extends Omit<FilterFieldsGroupProps, "labels" | "className"> {
  labels?: FilterFieldsPopoverLabels;
  activeCount: number;
  triggerClassName?: string;
  contentClassName?: string;
}

/** Desktop and mobile keep separate open state: one shared boolean opens both Radix primitives at once. */
export function FilterFieldsPopover({
  fields,
  onApply,
  onReset,
  onDiscard,
  anyValue,
  labels = englishFilterFieldsPopoverLabels,
  leading,
  trailing,
  activeCount,
  triggerClassName,
  contentClassName = "w-[min(520px,90vw)] p-3",
}: FilterFieldsPopoverProps) {
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeBoth = () => {
    setDesktopOpen(false);
    setMobileOpen(false);
  };

  const group = (
    <FilterFieldsGroup
      fields={fields}
      anyValue={anyValue}
      labels={labels}
      leading={leading}
      trailing={trailing}
      onApply={(values) => {
        onApply(values);
        closeBoth();
      }}
      onReset={() => {
        onReset();
        closeBoth();
      }}
      onDiscard={
        onDiscard &&
        (() => {
          onDiscard();
          closeBoth();
        })
      }
    />
  );

  const triggerContent = (
    <>
      <SlidersHorizontal className="size-4" />
      {labels.button}
      {activeCount > 0 && (
        <span className="ml-0.5 grid size-5 place-items-center rounded-full bg-brand text-[11px] font-semibold text-primary-foreground">
          {activeCount}
        </span>
      )}
    </>
  );

  const triggerClasses = cn(
    "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors",
    activeCount > 0
      ? "border-brand bg-brand-wash text-brand-dark"
      : "border-border text-muted-foreground hover:text-foreground",
    triggerClassName,
  );

  return (
    <>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <button type="button" className={cn(triggerClasses, "sm:hidden")}>
            {triggerContent}
          </button>
        </SheetTrigger>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto sm:hidden">
          <SheetHeader>
            <SheetTitle>{labels.title}</SheetTitle>
          </SheetHeader>
          <div className="mt-2">{group}</div>
        </SheetContent>
      </Sheet>

      <Popover open={desktopOpen} onOpenChange={setDesktopOpen}>
        <PopoverTrigger asChild>
          <button type="button" className={cn("hidden", triggerClasses, "sm:inline-flex")}>
            {triggerContent}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className={contentClassName}>
          {group}
        </PopoverContent>
      </Popover>
    </>
  );
}
