import { useState, useRef } from "react";
import { Wallet, Plus, Trash2, Pencil, RefreshCw, ArchiveRestore, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { useWallets } from "@/hooks/useWallets";
import { useBillingCycle } from "@/hooks/useBillingCycle";
import { getCycleRangeForDate } from "@/lib/dateCycle";
import { type Wallet as WalletType } from "@/db/db";
import { exportBackupBlob, importBackupFile } from "@/lib/backupService";
import type { WalletUpdateInput } from "@/lib/validation";
import { formatIDR } from "@/lib/utils";

import {
  ConfirmModal,
  BrutalButton,
  SmallIconButton,
  EmptyState,
} from "@/components/atoms";
import {
  WalletCard,
  WalletFormModal,
  ProfileCard,
} from "@/components/molecules";
import {
  DataManagementSection,
  BackupRestoreSection,
  AiSettingsSection,
} from "@/components/organisms";
import { MainPageTemplate } from "@/components/templates";

// ─── SettingsScreen ───────────────────────────────────────────────────────────

export function SettingsScreen() {
  const { user, logout } = useAuth();
  const {
    wallets,
    archivedWallets,
    addWallet,
    updateWallet,
    setPrimaryWallet,
    removeWallet,
    unarchiveWallet,
    reconcileAllWallets,
  } = useWallets();
  const { billingStartDay, updateBillingStartDay } = useBillingCycle();
  const activeCycle = getCycleRangeForDate(new Date(), billingStartDay);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<WalletType | null>(null);

  // Confirm modals
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [deletingWallet, setDeletingWallet] = useState<WalletType | null>(null);
  const [importConfirmOpen, setImportConfirmOpen] = useState(false);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isReconciling, setIsReconciling] = useState(false);

  async function handleLogoutConfirm() {
    await logout();
    setLogoutConfirmOpen(false);
    toast.info("Berhasil logout.");
  }

  async function handleDeleteWalletConfirm() {
    if (!deletingWallet?.id) return;
    try {
      const result = await removeWallet(deletingWallet.id);
      setDeletingWallet(null);
      if (result.mode === "archived") {
        toast.info(
          `Dompet diarsipkan karena memiliki ${result.txCount} riwayat transaksi.`
        );
      } else {
        toast.success("Dompet berhasil dihapus.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus dompet.");
    }
  }

  async function handleUpdateWallet(data: WalletUpdateInput) {
    if (!editingWallet?.id) return;
    await updateWallet(editingWallet.id, data);
    setEditingWallet(null);
  }

  async function handleSetPrimaryWallet(w: WalletType) {
    try {
      await setPrimaryWallet(w.id);
      toast.success(`"${w.name}" dijadikan dompet utama.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengatur dompet utama."
      );
    }
  }

  async function handleReconcileAll() {
    try {
      setIsReconciling(true);
      const result = await reconcileAllWallets();
      if (result.fixed.length === 0) {
        toast.success(`Semua ${result.checked} dompet sudah sinkron dengan transaksi.`);
      } else {
        toast.success(`${result.fixed.length} dompet berhasil disinkronkan ulang.`);
      }
    } catch (error) {
      console.error("Reconcile failed:", error);
      toast.error("Gagal melakukan rekonsiliasi dompet.");
    } finally {
      setIsReconciling(false);
    }
  }

  async function handleRestoreWallet(w: WalletType) {
    try {
      await unarchiveWallet(w.id);
      toast.success(`Dompet "${w.name}" dipulihkan.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal memulihkan dompet.");
    }
  }

  // ── Backup & Restore Logic ──────────────────────────────────────────────────

  async function handleExport() {
    try {
      setIsExporting(true);
      const blob = await exportBackupBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const date = new Date().toISOString().split("T")[0];
      link.href = url;
      link.download = `kantiarta-backup-${date}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("Data berhasil diekspor.");
    } catch (error) {
      console.error("Export failed:", error);
      toast.error("Gagal mengekspor data.");
    } finally {
      setIsExporting(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setImportConfirmOpen(true);
    }
    e.target.value = "";
  }

  async function handleImportConfirm() {
    if (!selectedFile) return;
    try {
      setIsImporting(true);
      setImportConfirmOpen(false);
      const report = await importBackupFile(selectedFile);
      const extra =
        report.repairs.length > 0
          ? ` (${report.repairs.length} penyesuaian otomatis diterapkan)`
          : "";
      toast.success(
        `Berhasil impor ${report.transactionsCount} transaksi dan ${report.walletsCount} dompet${extra}. Aplikasi akan dimuat ulang.`
      );
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      console.error("Import failed:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal mengimpor data. Pastikan format file benar."
      );
    } finally {
      setIsImporting(false);
      setSelectedFile(null);
    }
  }

  return (
    <MainPageTemplate title="Profil" bottomPadding="large">
      <div className="flex flex-col gap-5 py-3">
        {/* Profile Hero Banner */}
        <ProfileCard
          name={user?.name || "Pengguna"}
          billingStartDay={billingStartDay}
          onLogout={() => setLogoutConfirmOpen(true)}
        />

        {/* Wallets Section */}
        <div className="px-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <p className="text-xs font-semibold text-ink-muted">
              Dompet saya ({wallets.length})
            </p>
            <div className="flex items-center gap-2">
              {wallets.length > 0 && (
                <BrutalButton
                  variant="secondary"
                  size="sm"
                  onClick={handleReconcileAll}
                  disabled={isReconciling}
                  className="border whitespace-nowrap"
                >
                  <RefreshCw
                    size={12}
                    strokeWidth={2.25}
                    className={isReconciling ? "animate-spin" : ""}
                  />
                  Sinkron
                </BrutalButton>
              )}
              <BrutalButton
                variant="primary"
                size="sm"
                onClick={() => setAddModalOpen(true)}
                className="whitespace-nowrap"
              >
                <Plus size={13} strokeWidth={2.5} />
                Tambah dompet
              </BrutalButton>
            </div>
          </div>

          {wallets.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Belum ada dompet"
              description="Ketuk di sini untuk menambahkan dompet baru."
              bgColor="bg-surface-sand"
              onClick={() => setAddModalOpen(true)}
            />
          ) : (
            <div className="rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider overflow-hidden">
              {wallets.map((wallet) => (
                <WalletCard
                  key={wallet.id}
                  wallet={wallet}
                  variant="row"
                  actions={
                    <>
                      {!wallet.isPrimary && (
                        <SmallIconButton
                          type="button"
                          onClick={() => handleSetPrimaryWallet(wallet)}
                          icon={Star}
                          variant="white"
                          size="sm"
                          shadow={false}
                          title="Jadikan dompet utama"
                          aria-label={`Jadikan ${wallet.name} dompet utama`}
                        />
                      )}
                      <SmallIconButton
                        type="button"
                        onClick={() => setEditingWallet(wallet)}
                        icon={Pencil}
                        variant="white"
                        size="sm"
                        shadow={false}
                        aria-label={`Edit dompet ${wallet.name}`}
                      />
                      <SmallIconButton
                        type="button"
                        onClick={() => setDeletingWallet(wallet)}
                        icon={Trash2}
                        variant="rose"
                        size="sm"
                        shadow={false}
                        aria-label={`Hapus dompet ${wallet.name}`}
                      />
                    </>
                  }
                />
              ))}
            </div>
          )}

          {/* Archived Wallets */}
          {archivedWallets.length > 0 && (
            <div className="mt-4 pt-4 border-t border-dashed border-divider">
              <p className="text-xs font-semibold text-ink-muted mb-2">
                Arsip dompet ({archivedWallets.length})
              </p>
              <div className="rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider overflow-hidden">
                {archivedWallets.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink-primary truncate">
                        {w.name}
                      </p>
                      <p className="font-mono text-xs font-semibold text-ink-muted tabular-nums">
                        Saldo: {formatIDR(w.balance)}
                      </p>
                    </div>
                    <BrutalButton
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRestoreWallet(w)}
                      className="border shrink-0"
                    >
                      <ArchiveRestore size={12} strokeWidth={2.25} />
                      Pulihkan
                    </BrutalButton>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Data Management Section */}
        <DataManagementSection
          onCategoriesClick={() => navigate("/settings/categories")}
          onBudgetsClick={() => navigate("/settings/budgets")}
          billingStartDay={billingStartDay}
          activeCycleLabel={activeCycle.label}
          onBillingStartDayChange={(day) => {
            const next = updateBillingStartDay(day);
            toast.success(`Siklus bulanan diatur mulai tanggal ${next}.`);
          }}
        />

        {/* AI Configuration Section (collapsed by default) */}
        <AiSettingsSection />

        {/* Backup & Restore Section */}
        <BackupRestoreSection
          onExport={handleExport}
          onImport={() => fileInputRef.current?.click()}
          isExporting={isExporting}
          isImporting={isImporting}
        />

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json"
          className="hidden"
        />
      </div>

      {/* Modals */}
      <WalletFormModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={addWallet}
        mode="add"
        isFirstWallet={wallets.length === 0}
      />

      <WalletFormModal
        open={editingWallet !== null}
        onClose={() => setEditingWallet(null)}
        onSave={handleUpdateWallet}
        initialData={editingWallet ?? undefined}
        mode="edit"
      />

      <ConfirmModal
        open={deletingWallet !== null}
        title="Hapus atau arsipkan dompet"
        message={`Jika "${deletingWallet?.name}" memiliki riwayat transaksi, dompet akan diarsipkan agar saldo dan transaksi lama tetap akurat. Jika belum ada transaksi, dompet akan dihapus permanen.`}
        confirmLabel="Lanjutkan"
        cancelLabel="Batal"
        variant="danger"
        onConfirm={handleDeleteWalletConfirm}
        onCancel={() => setDeletingWallet(null)}
      />

      <ConfirmModal
        open={importConfirmOpen}
        title="Konfirmasi impor"
        message="Mengimpor data akan memvalidasi file backup terlebih dahulu, lalu mengganti data lokal saat ini secara atomik. Lanjutkan?"
        confirmLabel="Ya, impor"
        cancelLabel="Batal"
        variant="warning"
        onConfirm={handleImportConfirm}
        onCancel={() => {
          setImportConfirmOpen(false);
          setSelectedFile(null);
        }}
      />

      <ConfirmModal
        open={logoutConfirmOpen}
        title="Reset profil"
        message="Profil dan semua data lokal akan dihapus dari perangkat ini. Pastikan kamu sudah melakukan ekspor cadangan JSON jika diperlukan."
        confirmLabel="Ya, reset"
        cancelLabel="Batal"
        variant="warning"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </MainPageTemplate>
  );
}
