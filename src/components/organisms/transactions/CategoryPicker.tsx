import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { SelectField } from "@/components/atoms";
import { SelectPickerScreen, type SelectOption } from "@/components/molecules";
import { cn } from "@/lib/utils";

interface CategoryPickerProps {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  selectedValueLabel: string;
  options: SelectOption[];
  error?: string;
  onSelect: (value: string, label: string, accentColor?: string) => void;
  accentColor?: string;
  valueHint?: string;
  variant?: "field" | "row";
  searchable?: boolean;
}

export function CategoryPicker({
  id,
  label,
  placeholder = "Ketuk untuk pilih...",
  value,
  selectedValueLabel,
  options,
  error,
  onSelect,
  accentColor,
  valueHint,
  variant = "field",
  searchable = false,
}: CategoryPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {variant === "row" ? (
        <div className="flex flex-col gap-1">
          <button
            id={id}
            type="button"
            onClick={() => setOpen(true)}
            className="flex w-full items-center gap-3 py-1 text-left cursor-pointer tactile-flat rounded-[6px]"
          >
            <div
              className="h-7 w-[3px] shrink-0 rounded-none bg-divider"
              style={accentColor ? { backgroundColor: accentColor } : undefined}
            />
            <div className="flex-1 min-w-0">
              <span className="block text-[11px] font-medium text-ink-muted">
                {label}
              </span>
              <span
                className={cn(
                  "block text-sm truncate mt-0.5",
                  selectedValueLabel
                    ? "font-bold text-ink-primary"
                    : "font-medium text-ink-muted/70"
                )}
              >
                {selectedValueLabel || placeholder}
              </span>
            </div>
            {valueHint && (
              <span className="shrink-0 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                {valueHint}
              </span>
            )}
            <ChevronRight size={16} strokeWidth={2.25} className="shrink-0 text-ink-muted" />
          </button>
          {error && (
            <p className="text-[11px] font-semibold text-sem-expense">{error}</p>
          )}
        </div>
      ) : (
        <SelectField
          id={id}
          label={label}
          placeholder={placeholder}
          value={selectedValueLabel || undefined}
          error={error}
          accentColor={accentColor}
          valueHint={valueHint}
          onClick={() => setOpen(true)}
        />
      )}

      {open && (
        <div className="absolute inset-0 z-[80]">
          <SelectPickerScreen
            title={`Pilih ${label.toLowerCase()}`}
            options={options}
            selectedValue={value}
            searchable={searchable}
            emptyMessage="Belum ada pilihan."
            onSelect={(val: string, opt: SelectOption) => {
              onSelect(val, opt.label, opt.accentColor);
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
}
