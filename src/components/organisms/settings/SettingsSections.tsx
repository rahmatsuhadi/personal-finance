import { Tags, Target, Download, Upload, CalendarClock } from "lucide-react";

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
    <div className="px-4 space-y-2.5">
      <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted">
        Manajemen Data
      </p>
      <button
        type="button"
        onClick={onCategoriesClick}
        className="w-full rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3.5 flex items-center justify-between tactile-sm cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-[6px] border-[1.5px] border-ink-primary bg-[#E5F7FC] text-[#0C5E78] flex items-center justify-center">
            <Tags size={18} strokeWidth={2.5} />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-ink-primary">Kelola Kategori</p>
            <p className="text-xs text-ink-muted">Ubah, tambah, atau hapus kategori</p>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onBudgetsClick}
        className="w-full rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3.5 flex items-center justify-between tactile-sm cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 shrink-0 rounded-[6px] border-[1.5px] border-ink-primary bg-[#FFF1E5] text-[#9A3412] flex items-center justify-center">
            <Target size={18} strokeWidth={2.5} />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-ink-primary">Atur Anggaran</p>
            <p className="text-xs text-ink-muted">Kelola target pengeluaran kategori</p>
          </div>
        </div>
      </button>

      {onBillingStartDayChange && (
        <div className="w-full rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3.5 flex items-center justify-between gap-3 shadow-brutal-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-[6px] border-[1.5px] border-ink-primary bg-sem-warning-surface text-sem-warning flex items-center justify-center">
              <CalendarClock size={18} strokeWidth={2.5} />
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-bold text-ink-primary">Siklus Bulanan</p>
              <p className="text-xs text-ink-muted truncate">
                {activeCycleLabel ?? `Mulai tanggal ${billingStartDay}`}
              </p>
            </div>
          </div>

          <select
            aria-label="Pilih tanggal mulai siklus"
            value={billingStartDay}
            onChange={(e) => onBillingStartDayChange(Number(e.target.value))}
            className="rounded-[6px] border-[1.5px] border-ink-primary bg-brand-lime px-2.5 py-1.5 text-xs font-bold text-ink-primary shadow-brutal-sm outline-none cursor-pointer shrink-0"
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
      <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted mb-2.5">
        Backup & Pemulihan
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onExport}
          disabled={isExporting}
          className="rounded-[8px] border-[1.5px] border-ink-primary bg-brand-lime text-ink-primary p-4 flex flex-col items-center gap-2 tactile-sm cursor-pointer disabled:opacity-50"
        >
          <Download size={22} strokeWidth={2.5} />
          <div className="text-center">
            <p className="text-xs font-bold">Ekspor Data</p>
            <p className="text-[11px] font-medium text-ink-primary/75">Simpan ke JSON</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onImport}
          disabled={isImporting}
          className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary p-4 flex flex-col items-center gap-2 tactile-sm cursor-pointer disabled:opacity-50"
        >
          <Upload size={22} strokeWidth={2.5} />
          <div className="text-center">
            <p className="text-xs font-bold">Impor Data</p>
            <p className="text-[11px] font-medium text-ink-muted">Muat dari file</p>
          </div>
        </button>
      </div>
    </div>
  );
}
