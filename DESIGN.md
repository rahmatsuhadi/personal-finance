# Kanti Arta Design System — Refined Neo-Brutal (*Tactile Neo-Paper*)

> **Single Source of Truth** untuk seluruh UI, styling, token CSS, komponen, dan halaman **Kanti Arta** (`React 19` + `Tailwind CSS v4` + `Vite PWA` + `Capacitor Android` + `Dexie IndexedDB`).
> Semua PR/perubahan UI di branch redesign wajib mengacu ke dokumen ini agar konsisten, nyaman dipakai harian, dan lulus kontras WCAG AA.

---

## 1. Filosofi & 6 Aturan Wajib (*Non-Negotiable Rules*)

Kanti Arta mempertahankan **jiwa mekanik-tactile Neo-Brutalism** (aksen Lime ikonik, garis tegas, tombol yang terasa "ngeklik", dan maskot **Luna**) sambil membuang elemen yang menyebabkan *visual fatigue* dan *financial anxiety* (pelangi neon, *double border*, shadow tabrakan, dan teks mikro tak terbaca).

### 6 Aturan Wajib
1. **Aturan Warna 80 / 15 / 5**
   - **80% Netral Hangat**: Canvas `#F7F4ED` dan Card `#FFFFFF`.
   - **15% Struktur & Teks**: Ink `#111111`, Muted `#5C5850`, Divider `#E6E1D6`, Subtle `#EFECE3`.
   - **5% Brand Lime (`#C6F135`)**: Hanya dipakai untuk **Total Saldo Hero**, **Primary CTA**, dan **Active State** (navigasi/filter/tanggal terpilih). Dilarang menyebar warna Lime ke card dekoratif biasa.
2. **Floating Cards Only — Zero Double Borders & Zero Clipped Shadows**
   - **Dilarang** menaruh child card yang memiliki `border` + `shadow` di dalam parent dengan `gap-0 divide-x-2 / divide-y-2` (seperti di `MetricCard`, `SummaryCard`, `TransactionItem` versi lama).
   - List mutasi/item memakai **SATU container floating card** (`1.5px solid #111111` + `shadow-brutal-md`) dengan garis pemisah internal tipis **`1px solid #E6E1D6`** dan tanpa shadow di tiap baris.
   - Grid 2 kolom memakai `gap-3` (`12px`) agar setiap card berdiri utuh tanpa shadow terpotong.
3. **Satu Arah Cahaya (Kanan-Bawah / `+X, +Y` Only)**
   - Seluruh hard orthogonal shadow wajib jatuh ke **kanan-bawah** (`2px 2px`, `3px 3px`, atau `4px 4px`).
   - **Dilarang** shadow ke atas (seperti `0 -4px 0` pada `TabBar` lama) dan **dilarang** menaruh shadow hitam di atas background gelap/hitam.
4. **Fisika Tombol Mekanik Sejati**
   - Elemen dengan shadow (`tactile-md` / `tactile-sm`) saat ditekan **masuk ke dalam bayangannya** sampai menempel datar (`transform: translate(X, Y)` + `box-shadow: none`).
   - Elemen datar tanpa shadow (`tactile-flat`, mis. baris transaksi atau tab flat) **TIDAK BOLEH memunculkan shadow mendadak** saat `:active` — cukup perubahan surface (`#EFECE3`) atau `scale(0.985)`.
5. **Lepas `* { border-radius: 0px !important; }`**
   - Hapus aturan nuclear reset `0px !important` di `src/index.css`.
   - Gunakan sudut tegas tapi ramah: `8px` untuk card/button, `6px` untuk input/control, `16px` untuk sudut atas bottom sheet, dan `9999px` (`rounded-full`) untuk pill, chip filter, dan status dot.
6. **Standar Kontras WCAG AA (>= 4.5:1)**
   - Semua pasangan teks & background wajib lolos rasio kontras minimal `4.5:1`.
   - Dilarang teks putih di atas `orange`, `lime`, `yellow`, atau `cyan`. Dilarang teks neon `emerald` (`#00c47a`) di atas putih atau kuning.

---

## 2. Sistem Warna & Token CSS (`src/index.css`)

### 2.1 Palet Utama & Token `@theme inline`

| Token CSS (`:root` / `@theme inline`) | Utility Tailwind v4 | Hex | Kontras Terverifikasi | Penggunaan Wajib |
| --- | --- | --- | --- | --- |
| `--surface-canvas` | `bg-surface-canvas` | `#F7F4ED` | `17.2:1` vs `#111111` | Background utama seluruh halaman app |
| `--surface-card` | `bg-surface-card` | `#FFFFFF` | `18.9:1` vs `#111111` | Permukaan card, header tab, modal, tab bar, input |
| `--surface-subtle` | `bg-surface-subtle` | `#EFECE3` | `16.0:1` vs `#111111` | Hover baris datar, background secondary badge, slot kosong kalender |
| `--surface-backdrop` | `bg-surface-backdrop` | `#EAE5D9` | — | Backdrop luar di viewport desktop (`>= 640px`) di luar shell `430px` |
| `--border-divider` | `border-divider` | `#E6E1D6` | — | Garis pemisah internal (`1px`) di dalam list/card |
| `--ink-primary` | `text-ink-primary` / `border-ink-primary` | `#111111` | `18.9:1` on `#FFFFFF` | Teks utama, angka, judul, border struktural |
| `--ink-muted` | `text-ink-muted` | `#5C5850` | `7.1:1` on `#FFFFFF`, `6.4:1` on `#F7F4ED` | Subjudul, tanggal, kategori, placeholder, label sekunder |
| `--brand-lime` | `bg-brand-lime` | `#C6F135` | `14.4:1` vs `#111111` | Hero Total Saldo, Primary CTA, active tab/chip/tanggal |
| `--ai-violet` | `text-ai-violet` | `#6D28D9` | `6.0:1` on `#F3E8FF` | Teks & ikon tombol/fitur AI Luna |
| `--ai-violet-surface` | `bg-ai-violet-surface` | `#F3E8FF` | `6.0:1` vs `#6D28D9` | Permukaan badge/tombol AI Luna & bubble user |

### 2.2 Warna Semantik Keuangan

| Makna | Token Ink / Ikon | Hex Ink | Token Surface | Hex Surface | Kontras | Penggunaan |
| --- | --- | --- | --- | --- | --- | --- |
| **Pemasukan** | `--sem-income` | `#0D7A4B` | `--sem-income-surface` | `#E6F7EE` | `4.84:1` (surface), `5.3:1` (putih) | Nominal masuk (`+Rp`), metric card masuk, dot kalender masuk, bar aman |
| **Pengeluaran** | `--sem-expense` | `#C92A2A` | `--sem-expense-surface` | `#FDECEC` | `4.78:1` (surface), `5.4:1` (putih) | Nominal keluar (`-Rp`), metric card keluar, tombol hapus/danger, dot kalender keluar |
| **Peringatan / Budget >= 80%** | `--sem-warning` (`#825400` teks / `#9A6700` ikon) | `#825400` | `--sem-warning-surface` | `#FFF4CC` | `5.93:1` (surface) | Banner budget alert, progress bar `warning`, badge waspada |
| **Transfer / Info** | `--sem-transfer` | `#1D4ED8` | `--sem-transfer-surface` | `#EFF6FF` | `6.2:1` (surface) | Nominal & ikon mutasi transfer antar dompet, info banner |

### 2.3 Backward-Compatible Dexie DB `colorClass` Mapping (`src/lib/colorMap.ts`)

Database IndexedDB (`src/db/db.ts`) dan file JSON backup milik pengguna menyimpan string `colorClass` pada `Wallet.colorClass` dan `Category.colorClass` (total 10 nilai: `brutal-lime`, `brutal-emerald`, `brutal-cyan`, `brutal-blue`, `brutal-purple`, `brutal-pink`, `brutal-orange`, `brutal-yellow`, `brutal-rose`, `brutal-black`).

**Aturan Wajib:**
1. **Jangan ubah nilai string di IndexedDB / schema backup** — data lama dan impor JSON pengguna harus tetap 100% kompatibel.
2. **Dilarang keras menulis template class dinamis `bg-${c.colorClass}`** (saat ini ada di 7 file halaman seperti `AddTransactionScreen`, `EditTransactionScreen`, `StatisticsScreen`, `CategoryListScreen`, `BudgetSetupScreen`, `BudgetFormScreen`, `BudgetDetailScreen`). Tailwind CSS v4 static scanner bisa gagal mendeteksi class dinamis jika utilitasnya tidak muncul statis.
3. Buat helper tunggal `src/lib/colorMap.ts` yang memetakan 10 nilai tersebut ke **class statis penuh** dengan permukaan pastel lembut + ink/ikon kontras tinggi + hex chart:

| `db.colorClass` | `surfaceClass` (Tinted Surface) | `inkClass` (Kontras >= 4.5:1) | `accentHex` (Strip/Dot/Chart) | `label` |
| --- | --- | --- | --- | --- |
| `brutal-lime` | `bg-[#EFFAC4]` | `text-[#3B5200]` | `#C6F135` | Lime |
| `brutal-emerald` | `bg-[#E6F7EE]` | `text-[#0D7A4B]` | `#0D7A4B` | Hijau |
| `brutal-cyan` | `bg-[#E5F7FC]` | `text-[#0C5E78]` | `#0EA5E9` | Biru Langit |
| `brutal-blue` | `bg-[#EFF6FF]` | `text-[#1D4ED8]` | `#1D4ED8` | Biru |
| `brutal-purple` | `bg-[#F3E8FF]` | `text-[#6D28D9]` | `#6D28D9` | Ungu |
| `brutal-pink` | `bg-[#FCE8F3]` | `text-[#9D174D]` | `#DB2777` | Pink |
| `brutal-orange` | `bg-[#FFF1E5]` | `text-[#9A3412]` | `#EA580C` | Oranye |
| `brutal-yellow` | `bg-[#FFF4CC]` | `text-[#825400]` | `#D97706` | Kuning |
| `brutal-rose` | `bg-[#FDECEC]` | `text-[#C92A2A]` | `#C92A2A` | Merah |
| `brutal-black` | `bg-[#EFECE3]` | `text-[#111111]` | `#111111` | Hitam |

- **Perlakuan Dompet (`WalletCard`)**: Card dompet wajib memakai latar bersih **`#FFFFFF`** (`bg-surface-card`) + indikator/badge aksen kecil dari `colorMap` (strip kiri `4px` atau pill ikon `surfaceClass` + `inkClass`), **BUKAN** seluruh card diisi neon solid.
- **Perlakuan Ikon Kategori**: Kotak ikon kategori menggunakan `surfaceClass` + ikon `inkClass` (bukan `text-white` di atas warna terang yang sering hilang).

---

## 3. Tipografi & Strategi Offline-First (PWA + Capacitor Android)

Kanti Arta adalah aplikasi **offline-first** (`vite-plugin-pwa` + `@capacitor/android`). Oleh karena itu, **dilarang bergantung hanya pada CDN Google Fonts** (`<link href="https://fonts.googleapis.com/...">`).

### 3.1 Paket Font Bundled Lokal
Wajib install dan import lokal di `src/main.tsx` (atau `src/index.css`):
- `@fontsource/space-grotesk` (600, 700) — *Display & Headings*
- `@fontsource/plus-jakarta-sans` (400, 500, 600, 700, 800) — *Body & UI Controls*
- `@fontsource/jetbrains-mono` (500, 600, 700) — *Nominal Rupiah, Persentase, Tanggal Ledger*

### 3.2 Registrasi Token Tailwind v4 (`@theme inline`)
Perbaiki bug token `--font-family-sans` menjadi token resmi Tailwind v4:
```css
--font-display: "Space Grotesk", "Plus Jakarta Sans", sans-serif;
--font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
```

### 3.3 Skala Tipografi & Batas Minimum

| Peran | Font | Ukuran & Line Height | Weight | Aturan Tambahan |
| --- | --- | --- | --- | --- |
| **Hero Saldo** | `font-display` + `tabular-nums` | `28px` / `1.1` | `700` | Tracking `-0.02em`, angka Rupiah sejajar |
| **Page Title** | `font-display` | `18px–20px` / `1.2` | `700` | Tidak wajib `uppercase` semua (Title Case lebih ramah dibaca) |
| **Section Heading** | `font-sans` | `12px` / `1.3` | `700` | `uppercase`, `tracking-[0.04em]`, `text-ink-muted` |
| **Card / Item Title** | `font-sans` | `14px` / `1.35` | `700` | Single-line `truncate` bila perlu |
| **Body / Deskripsi** | `font-sans` | `13px–14px` / `1.45` | `500` | Warna `#111111` atau `#5C5850` |
| **Label / Meta / Badge** | `font-sans` | **`11px`** (batas bawah!) / `1.25` | `600–700` | **DILARANG keras pakai `< 11px`** (`7px–10px` `font-black` dihapus total) |
| **Nominal Keuangan** | `font-mono` (atau `font-sans` + `tabular-nums`) | `12px–28px` | `700` | Wajib class `.tabular-nums` (`font-variant-numeric: tabular-nums`) |

---

## 4. Geometri, Border, Shadow & Fisika Interaksi

### 4.1 Token Border & Radius
- **Border Struktural**: `1.5px solid #111111` (card utama, button, input, header, tab bar). *Catatan: menggantikan `border-2`/`border-4` yang terlalu berat di layar kecil.*
- **Border Internal**: `1px solid #E6E1D6` (`border-divider`) untuk garis pemisah di dalam card/daftar.
- **Border Modal & Frame Desktop**: `2px solid #111111` untuk `ConfirmModal`, dialog, dan batas shell `430px` di desktop.
- **Radius Tokens**:
  - `--radius-card: 8px` (`rounded-[8px]`) — card, button, alert banner, active nav tab
  - `--radius-control: 6px` (`rounded-[6px]`) — input, select, icon button kecil, cell kalender
  - `--radius-sheet: 16px` (`rounded-t-[16px]`) — sudut atas bottom drawer / modal sheet
  - `--radius-pill: 9999px` (`rounded-full`) — filter chips, `FeaturePill`, `BrutalBadge`, AI Luna pill, `StatusIndicator` dots

### 4.2 Token Shadow (Arah Kanan-Bawah Konsisten)
- `--shadow-brutal-sm: 2px 2px 0px 0px #111111` (chip, badge, tombol ikon kecil, tab aktif, wallet compact)
- `--shadow-brutal-md: 3px 3px 0px 0px #111111` (card utama, tombol CTA, input, container transaksi)
- `--shadow-brutal-lg: 4px 4px 0px 0px #111111` (modal/dialog konfirmasi & empty state icon box)
- **Deprecated / Dihapus**: `--shadow-brutal-xl`, `shadow-brutal-xs` (tidak terdefinisi di `TxConfirmCard`), dan `--shadow` / `shadow-shadow` sisa shadcn.

### 4.3 Fisika Interaksi (`.tactile-*` menggantikan `.brutal-press`)
Definisikan 3 utility class resmi di `src/index.css`:

```css
.tactile-md {
  box-shadow: var(--shadow-brutal-md);
  transition: transform 90ms ease, box-shadow 90ms ease, background-color 120ms ease;
}
.tactile-md:hover:not(:disabled) {
  transform: translate(1px, 1px);
  box-shadow: var(--shadow-brutal-sm);
}
.tactile-md:active:not(:disabled) {
  transform: translate(3px, 3px);
  box-shadow: 0px 0px 0px 0px #111111;
}

.tactile-sm {
  box-shadow: var(--shadow-brutal-sm);
  transition: transform 90ms ease, box-shadow 90ms ease, background-color 120ms ease;
}
.tactile-sm:hover:not(:disabled) {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0px 0px #111111;
}
.tactile-sm:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: 0px 0px 0px 0px #111111;
}

.tactile-flat {
  transition: background-color 120ms ease, transform 90ms ease;
}
.tactile-flat:hover:not(:disabled) {
  background-color: var(--surface-subtle);
}
.tactile-flat:active:not(:disabled) {
  transform: scale(0.985);
}
```

- **Aksesibilitas & Motion**:
  - Focus keyboard: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]`.
  - Respect `@media (prefers-reduced-motion: reduce)` dengan mematikan transisi `transform` dan animasi maskot/loading.

---

## 5. Layout Responsif & App Shell (`max-w-[430px]`)

Untuk menghilangkan efek melar **1280px edge-to-edge** di browser desktop sekaligus tetap native penuh di HP / Capacitor Android:

| Breakpoint | Perilaku Shell |
| --- | --- |
| **Mobile (`< 640px` & Capacitor Android)** | Lebar `w-full`, tinggi `min-h-dvh`, background `bg-surface-canvas` (`#F7F4ED`), safe area `--safe-top` & `--safe-bottom`. |
| **Tablet / Desktop (`>= 640px`)** | Outer viewport memakai `bg-surface-backdrop` (`#EAE5D9`). Seluruh aplikasi dikunci dalam container **`w-full max-w-[430px] mx-auto min-h-dvh border-x-2 border-ink-primary bg-surface-canvas relative`**. |

### Aturan Positioning Fixed/Sticky & Spacing
- Semua elemen `fixed` (`TabBar`, `FilterDrawer`, `CalendarDayDrawer`, `ScannerOverlay`, `Toaster`, overlay stack screen) **WAJIB** dibatasi dengan `max-w-[430px] mx-auto left-0 right-0` agar tidak melebar keluar shell di desktop.
- **Standar Padding & Rhythm**:
  - Konten halaman: `px-4 py-3` dengan vertical gap konsisten `space-y-3` / `gap-3` (`12px`).
  - Container scroll horizontal (`WalletHorizontalList`, prompt chips Luna): wajib tambah `pb-2` (`padding-bottom: 8px`) agar `shadow-brutal-sm` / `shadow-brutal-md` di bawah card tidak pernah terpotong `overflow-x-auto`.
- **Unified White Header**:
  - Seluruh halaman tab (`Home`, `Calendar`, `Statistics`, `Settings`) memakai header seragam **`bg-surface-card` (`#FFFFFF`)**, `border-b-[1.5px] border-ink-primary`, dan teks `#111111`. Tidak ada lagi header pelangi per tab.

---

## 6. Spesifikasi Komponen Kanti Arta

| Komponen / File | Spesifikasi Desain Baru |
| --- | --- |
| `AppNavigator` & `TabNavigator` | Shell terpusat `max-w-[430px]`. `TabBar` memakai `bg-surface-card border-t-[1.5px] border-ink-primary` **tanpa shadow ke atas**. Tab aktif memakai pill `bg-brand-lime border-[1.5px] border-ink-primary rounded-[8px] tactile-sm`. Tombol `+` tengah memakai `bg-ink-primary text-brand-lime border-[1.5px] border-ink-primary rounded-[8px] shadow-[2px_2px_0_#C6F135]` (hapus `brutal-press` ganda!). |
| `MainPageTemplate` & `AppHeader` | Header putih `#FFFFFF`, teks `#111111`, tinggi terukur, tombol kembali/aksi memakai `SmallIconButton` (`tactile-sm`) tanpa shadow hitam di atas background hitam. |
| `BrutalButton` | 5 varian kontras tinggi: `primary` (`bg-brand-lime text-ink-primary`), `dark` (`bg-ink-primary text-white`), `secondary` (`bg-surface-card text-ink-primary`), `danger` (`bg-sem-expense text-white`), `ghost` (`bg-transparent text-ink-primary tactile-flat`, tanpa shadow). |
| `BrutalInput` & `SelectField` | `bg-surface-card border-[1.5px] border-ink-primary rounded-[6px] shadow-brutal-sm` dengan state fokus jelas (`focus:bg-white focus-visible:ring-2`). |
| `TotalBalanceCard` | Floating card di dalam `px-4 pt-3` (bukan full-bleed tanpa border!), `bg-brand-lime border-[1.5px] border-ink-primary rounded-[8px] shadow-brutal-md p-4`. |
| `MetricCard` & `SummaryCard` | Grid `grid-cols-2 gap-3` (BUKAN `gap-0 divide-x-2`). Card Masuk (`bg-sem-income-surface text-sem-income`), Card Keluar (`bg-sem-expense-surface text-sem-expense`), masing-masing `border-[1.5px] rounded-[8px] shadow-brutal-sm`. |
| `BudgetAlertBanner` | Floating banner `bg-sem-warning-surface text-sem-warning border-[1.5px] border-ink-primary rounded-[8px] tactile-sm` dengan ikon `#9A6700` dan badge persentase tegas. |
| `WalletCard` & `WalletHorizontalList` | Container horizontal `px-4 pb-2`. Tiap `WalletCard` berlatar `#FFFFFF` + strip/ikon berwarna dari `src/lib/colorMap.ts` + `tabular-nums`. |
| `TransactionItem` & `TransactionHistorySection` | Satu floating card putih (`border-[1.5px] border-ink-primary rounded-[8px] shadow-brutal-md`) dengan divider internal `border-divider` (`1px #E6E1D6`) dan `tactile-flat` per baris. Nominal pakai `tabular-nums` + warna `text-sem-income` / `text-sem-expense` / `text-sem-transfer`. |
| `CalendarScreen` & `CalendarDayDrawer` | Hapus `bg-blue-500 border-blue-700` dan teks `7px/8px` yang sesak. Gunakan cell kalender `rounded-[6px]` dengan **dot indikator semantik** (`bg-sem-income` / `bg-sem-expense`) atau badge ringkas min `11px`, tanggal terpilih `bg-brand-lime border-[1.5px] border-ink-primary`. |
| `StatisticsScreen` & `CategoryChartSection` | Hapus `sticky top-[48px]` magic number yang meleset. Ringkasan 2x2 memakai `grid-cols-2 gap-3`, donut chart pakai stroke `#111111` `1.5px` + warna `colorMap.ts` (`accentHex`), legenda bersih dengan minimal `11px`. |
| `AIChatbotScreen`, `Mascot`, `TxConfirmCard` | Pertahankan maskot Luna & logika chat. Header putih `#FFFFFF` + aksen `--ai-violet` (`#6D28D9`) di `--ai-violet-surface` (`#F3E8FF`). Hapus `shadow-brutal-xs` pada `TxConfirmCard`, ganti dengan `tactile-sm` + `BrutalButton` standar. |
| `StatusIndicator` & `Toaster` (`sonner.tsx`) | `StatusIndicator` kembali bulat sempurna (`rounded-full`) berkat dihapusnya `* { border-radius: 0px !important }`. `Toaster` dibatasi `max-w-[398px]` dengan warna semantik `#E6F7EE` / `#FDECEC` / `#FFF4CC` / `#EFF6FF` + teks `#111111`. |

---

## 7. Roadmap Migrasi Bertahap

Pengerjaan dilakukan bertahap di branch **`feat/redesign-refined-neobrutal`** (satu fase selesai & terverifikasi sebelum lanjut fase berikutnya):

1. **Fase 1 — Foundation**: Install & bundle font `@fontsource/*`, tulis ulang `src/index.css`, buat `src/lib/colorMap.ts`, bersihkan 15 komponen `src/components/ui/*` yang tidak terpakai + `AddWalletModal.tsx` duplikat.
2. **Fase 2 — Shell, Navigasi & Atoms**: Terapkan shell `max-w-[430px]`, unify header putih, perbaiki `TabNavigator` & seluruh komponen di `src/components/atoms/*`.
3. **Fase 3 — Home, Onboarding & Transaksi**: Refactor `HomeScreen`, `OnboardingScreen`, dan alur `Add/Edit/Detail Transaction` termasuk menghapus semua `bg-${c.colorClass}` dinamis.
4. **Fase 4 — Calendar, Statistics, Budgets, Categories & Settings**: Refactor `CalendarScreen`, `StatisticsScreen`, fitur anggaran/kategori, dan seluruh card pengaturan.
5. **Fase 5 — AI Chat Luna UI Polish & Final QA**: Selaraskan tampilan chat/scanner/confirm card tanpa mengganggu logika AI offline, lalu verifikasi menyeluruh (`typecheck`, `lint`, `build`, `390px` & `1280px` preview, kontras WCAG AA).

---

## 8. Tabel Do / Don't Cepat

| Aspek | ❌ Don't (Gaya Lama) | ✅ Do (Refined Neo-Brutal) |
| --- | --- | --- |
| **Border & Shadow** | `gap-0 divide-x-2` membungkus card ber-`border-2 shadow-brutal-sm` | Gunakan `gap-3` antar floating card, atau 1 outer card dengan internal `1px #E6E1D6` |
| **Arah Shadow** | `boxShadow: "0 -4px 0 #0a0a0a"` ke atas atau shadow hitam di header hitam | Shadow hanya ke kanan-bawah (`2px 2px` / `3px 3px` / `4px 4px`) di atas permukaan terang |
| **Press Physics** | `.brutal-press` memunculkan shadow baru di elemen datar saat diklik | Gunakan `.tactile-md` / `.tactile-sm` untuk tombol timbul, `.tactile-flat` untuk baris daftar |
| **Warna & Kontras** | 9 warna neon solid + teks putih di oranye / emerald neon di kuning | 80% netral `#F7F4ED`/`#FFFFFF`, 5% Lime `#C6F135`, semantik kontras >= `4.5:1` |
| **Dynamic `colorClass`** | `className={\`bg-${c.colorClass}\`}` | Panggil `getColorToken(c.colorClass)` dari `src/lib/colorMap.ts` |
| **Tipografi** | Inter saja, `7px–10px font-black uppercase` | `Space Grotesk` + `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`), min **`11px`** |
| **Font Loading** | `<link>` Google Fonts CDN saja | Import `@fontsource/*` di bundle agar 100% jalan saat offline PWA / Android |
| **Radius** | `* { border-radius: 0px !important; }` | `8px` card/button, `6px` input, `16px` sheet atas, `9999px` pill & dot |
| **Layout Desktop** | Melar full `1280px` edge-to-edge | Center shell `max-w-[430px] mx-auto` di atas `#EAE5D9` (termasuk semua elemen `fixed`) |
