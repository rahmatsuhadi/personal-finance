import {
  Tags,
  Target,
  Download,
  Upload,
  CalendarClock,
  ChevronRight,
} from "lucide-react";

export interface SettingsSectionProps {
  onCategoriesClick: () => void;
  onBudgetsClick: () => void;
  billingStartDay?: number;
  activeCycleLabel?: string;
  onBillingStartDayChange?: (day: number) => void;
}

export function DataManagementSection({
  onCategoriesClick,
  onBudgetsClick,
  billingStartDay = 1,
  activeCycleLabel,
  onBillingStartDayChange,
}: SettingsSectionProps) {
  return (
    <div className="px-4">
      <p className="text-xs font-semibold text-ink-muted mb-2.5">
        Pengaturan &amp; data
      </p>

      <div className="rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider overflow-hidden">
        <button
          type="button"
          onClick={onCategoriesClick}
          className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left tactile-flat cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Tags size={18} strokeWidth={2} className="text-ink-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-primary leading-tight">
                Kategori
              </p>
              <p className="text-xs text-ink-muted leading-tight mt-0.5 truncate">
                Pemasukan dan pengeluaran
              </p>
            </div>
          </div>
          <ChevronRight
            size={16}
            strokeWidth={2}
            className="text-ink-muted shrink-0"
          />
        </button>

        <button
          type="button"
          onClick={onBudgetsClick}
          className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left tactile-flat cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Target size={18} strokeWidth={2} className="text-ink-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-ink-primary leading-tight">
                Anggaran
              </p>
              <p className="text-xs text-ink-muted leading-tight mt-0.5 truncate">
                Target batas per siklus
              </p>
            </div>
          </div>
          <ChevronRight
            size={16}
            strokeWidth={2}
            className="text-ink-muted shrink-0"
          />
        </button>

        {onBillingStartDayChange && (
          <div className="w-full px-3.5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <CalendarClock
                size={18}
                strokeWidth={2}
                className="text-ink-primary shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-ink-primary leading-tight">
                  Tanggal mulai siklus
                </p>
                <p className="font-mono text-xs text-ink-muted tabular-nums leading-tight mt-0.5 truncate">
                  {activeCycleLabel ?? `Mulai tanggal ${billingStartDay}`}
                </p>
              </div>
            </div>

            <select
              aria-label="Pilih tanggal mulai siklus"
              value={billingStartDay}
              onChange={(e) => onBillingStartDayChange(Number(e.target.value))}
              className="rounded-[6px] border border-ink-primary bg-surface-sand px-2.5 py-1.5 font-mono text-xs font-semibold text-ink-primary tabular-nums outline-none cursor-pointer shrink-0"
            >
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Tgl {d}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

export interface BackupRestoreSectionProps {
  onExport: () => void;
  onImport: () => void;
  isExporting: boolean;
  isImporting: boolean;
}

export function BackupRestoreSection({
  onExport,
  onImport,
  isExporting,
  isImporting,
}: BackupRestoreSectionProps) {
  return (
    <div className="px-4">
      <p className="text-xs font-semibold text-ink-muted mb-2.5">
        Backup &amp; pemulihan
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onExport}
          disabled={isExporting}
          className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary px-3.5 py-3.5 flex items-center gap-3 text-left tactile-flat cursor-pointer disabled:opacity-50"
        >
          <Download size={18} strokeWidth={2} className="text-ink-primary shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold leading-tight truncate">
              Ekspor JSON
            </p>
            <p className="text-[11px] font-medium text-ink-muted leading-tight mt-0.5 truncate">
              {isExporting ? "Menyimpan..." : "Simpan cadangan"}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onImport}
          disabled={isImporting}
          className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary px-3.5 py-3.5 flex items-center gap-3 text-left tactile-flat cursor-pointer disabled:opacity-50"
        >
          <Upload size={18} strokeWidth={2} className="text-ink-primary shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold leading-tight truncate">
              Impor JSON
            </p>
            <p className="text-[11px] font-medium text-ink-muted leading-tight mt-0.5 truncate">
              {isImporting ? "Memuat..." : "Pulihkan file"}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}
