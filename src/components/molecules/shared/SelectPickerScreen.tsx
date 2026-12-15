import { useState } from "react";
import { AppHeader } from "@/components/atoms/AppHeader";
import { BrutalButton } from "@/components/atoms/BrutalButton";
import { cn } from "@/lib/utils";
import { Search, Check } from "lucide-react";

// ─── Option Type ──────────────────────────────────────────────────────────────

export interface SelectOption {
  label: string;
  value: string;
  /** Optional sublabel di bawah label utama */
  sublabel?: string;
  /** Optional warna blok/badge kiri */
  accentColor?: string;
  /** Optional emoji/icon prefix */
  prefix?: React.ReactNode | string;
}

// ─── SelectPickerScreen ───────────────────────────────────────────────────────

interface SelectPickerScreenProps {
  title: string;
  options: SelectOption[];
  selectedValue?: string;
  selectedValues?: string[];
  multiple?: boolean;
  onSelect?: (value: string, option: SelectOption) => void;
  onSelectMultiple?: (values: string[]) => void;
  onClose: () => void;
  /** Apakah membutuhkan search bar */
  searchable?: boolean;
  /** Pesan kosong jika tidak ada opsi */
  emptyMessage?: string;
}

export function SelectPickerScreen({
  title,
  options,
  selectedValue,
  selectedValues,
  multiple = false,
  onSelect,
  onSelectMultiple,
  onClose,
  searchable = false,
  emptyMessage = "Tidak ada pilihan tersedia.",
}: SelectPickerScreenProps) {
  const [query, setQuery] = useState("");
  const [internalSelected, setInternalSelected] = useState<string[]>(
    selectedValues || (selectedValue ? [selectedValue] : [])
  );

  const filtered = searchable
    ? options.filter((o) =>
        o.label.toLowerCase().includes(query.toLowerCase()) ||
        (o.sublabel ?? "").toLowerCase().includes(query.toLowerCase())
      )
    : options;

  function handleSelect(option: SelectOption) {
    if (multiple) {
      if (internalSelected.includes(option.value)) {
        setInternalSelected(internalSelected.filter((v) => v !== option.value));
      } else {
        setInternalSelected([...internalSelected, option.value]);
      }
    } else {
      if (onSelect) onSelect(option.value, option);
      onClose();
    }
  }

  function handleSaveMultiple() {
    if (onSelectMultiple) onSelectMultiple(internalSelected);
    onClose();
  }

  return (
    <div className="flex flex-col h-dvh bg-surface-canvas">
      {/* AppHeader */}
      <AppHeader title={title} onBack={onClose} />

      {/* Search Bar */}
      {searchable && (
        <div className="px-4 pt-3 pb-2 bg-surface-canvas">
          <div className="relative">
            <Search
              size={16}
              strokeWidth={2.5}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="text"
              placeholder="Cari..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              className={cn(
                "w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card",
                "pl-9 pr-4 py-2.5 text-sm font-medium text-ink-primary",
                "placeholder:text-ink-muted/60 shadow-brutal-sm outline-none",
                "transition-all duration-75 focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]"
              )}
            />
          </div>
        </div>
      )}

      {/* Options List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6">
            <p className="text-sm font-bold text-ink-muted text-center">
              {emptyMessage}
            </p>
          </div>
        ) : (
          <ul className="mx-4 my-3 overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card shadow-brutal-md divide-y divide-divider">
            {filtered.map((option) => {
              const isSelected = multiple
                ? internalSelected.includes(option.value)
                : option.value === selectedValue;
              return (
                <li key={option.value}>
                  <button
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "flex w-full items-center gap-3 px-3.5 py-3 text-left tactile-flat cursor-pointer",
                      isSelected ? "bg-[#EFFAC4]" : "bg-surface-card"
                    )}
                  >
                    {/* Accent color strip / prefix */}
                    {option.accentColor && (
                      <div
                        className="h-8 w-1.5 shrink-0 rounded-full border border-ink-primary"
                        style={{ backgroundColor: option.accentColor }}
                      />
                    )}
                    {option.prefix && (
                      <span className="text-xl shrink-0">
                        {option.prefix}
                      </span>
                    )}

                    {/* Label */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-ink-primary">
                        {option.label}
                      </p>
                      {option.sublabel && (
                        <p className="text-xs font-medium text-ink-muted mt-0.5 tabular-nums">
                          {option.sublabel}
                        </p>
                      )}
                    </div>

                    {/* Checkmark if selected */}
                    {isSelected && (
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink-primary bg-brand-lime text-ink-primary">
                        <Check size={14} strokeWidth={3} />
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {multiple && (
        <div className="border-t-[1.5px] border-ink-primary bg-surface-card p-4 pb-[calc(var(--safe-bottom)+16px)] sticky bottom-0 z-10">
          <BrutalButton
            variant="primary"
            size="md"
            fullWidth
            onClick={handleSaveMultiple}
          >
            Simpan Pilihan ({internalSelected.length})
          </BrutalButton>
        </div>
      )}
    </div>
  );
}
