import { useState } from "react";
import { BarChart3, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { cn, formatIDR } from "@/lib/utils";
import { EmptyState } from "@/components/atoms";
import type { Transaction } from "@/db/db";
import { parseLocalDate } from "@/lib/dateCycle";

export interface PieSlice {
  categoryId: string;
  label: string;
  value: number;
  count: number;
  average: number;
  prevValue: number;
  deltaPercent: number | null;
  color: string;
  percentage: number;
  transactions: Transaction[];
}

interface PositionedSlice {
  slice: PieSlice;
  startAngle: number;
  endAngle: number;
}

interface SvgPieChartProps {
  slices: PieSlice[];
  activeIndex: number | null;
  onSliceClick: (index: number) => void;
  size?: number;
}

function SvgPieChart({
  slices,
  activeIndex,
  onSliceClick,
  size = 128,
}: SvgPieChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const outerBaseR = size / 2 - 8;
  const innerR = outerBaseR * 0.54;
  const activeR = outerBaseR + 4;

  if (slices.length === 0) return null;

  const positioned = slices.reduce<PositionedSlice[]>((acc, slice) => {
    const startAngle = acc.length > 0 ? acc[acc.length - 1].endAngle : -Math.PI / 2;
    const sweep = (slice.percentage / 100) * 2 * Math.PI;
    acc.push({ slice, startAngle, endAngle: startAngle + sweep });
    return acc;
  }, []);

  function polarToXY(angle: number, radius: number) {
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  }

  function describeFullDonut(outerR: number, holeR: number): string {
    return [
      `M ${cx} ${cy - outerR}`,
      `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy + outerR}`,
      `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy - outerR}`,
      `M ${cx} ${cy - holeR}`,
      `A ${holeR} ${holeR} 0 1 0 ${cx} ${cy + holeR}`,
      `A ${holeR} ${holeR} 0 1 0 ${cx} ${cy - holeR}`,
      "Z",
    ].join(" ");
  }

  function describeArc(
    startAngle: number,
    endAngle: number,
    outerR: number,
    holeR: number
  ): string {
    const start = polarToXY(startAngle, outerR);
    const end = polarToXY(endAngle, outerR);
    const startInner = polarToXY(startAngle, holeR);
    const endInner = polarToXY(endAngle, holeR);
    const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

    return [
      `M ${start.x} ${start.y}`,
      `A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
      `L ${endInner.x} ${endInner.y}`,
      `A ${holeR} ${holeR} 0 ${largeArcFlag} 0 ${startInner.x} ${startInner.y}`,
      "Z",
    ].join(" ");
  }

  const activeSlice = activeIndex !== null ? slices[activeIndex] : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0"
      role="img"
      aria-label="Grafik donat pengeluaran per kategori"
    >
      {positioned.map(({ slice, startAngle, endAngle }, i) => {
        const isActive = activeIndex === i;
        const outerR = isActive ? activeR : outerBaseR;
        const isFullCircle = slices.length === 1 || slice.percentage >= 99.99;

        const d = isFullCircle
          ? describeFullDonut(outerR, innerR)
          : describeArc(startAngle, endAngle, outerR, innerR);

        return (
          <path
            key={slice.categoryId || slice.label}
            d={d}
            fill={slice.color}
            fillRule={isFullCircle ? "evenodd" : undefined}
            stroke="#20211E"
            strokeWidth={isActive ? 2 : 1.5}
            style={{ cursor: "pointer", transition: "d 120ms ease" }}
            onClick={() => onSliceClick(i)}
          />
        );
      })}

      <circle
        cx={cx}
        cy={cy}
        r={innerR - 1}
        fill="#F8F7F1"
        stroke="#20211E"
        strokeWidth={1.5}
      />
      <text
        x={cx}
        y={cy - 6}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#20211E"
        fontSize="11"
        fontWeight="700"
        fontFamily="IBM Plex Mono, monospace"
      >
        {activeSlice ? `${activeSlice.percentage.toFixed(0)}%` : `${slices.length} kat`}
      </text>
      <text
        x={cx}
        y={cy + 10}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#525048"
        fontSize="11"
        fontWeight="500"
        fontFamily="IBM Plex Mono, monospace"
      >
        {activeSlice ? activeSlice.label.slice(0, 7) : "100%"}
      </text>
    </svg>
  );
}

export interface CategoryChartSectionProps {
  slices: PieSlice[];
  expenseTotal: number;
  onTransactionClick?: (tx: Transaction) => void;
}

function getSliceKey(slice: PieSlice): string {
  return slice.categoryId || slice.label;
}

export function CategoryChartSection({
  slices,
  expenseTotal,
  onTransactionClick,
}: CategoryChartSectionProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const foundIndex =
    selectedKey !== null ? slices.findIndex((s) => getSliceKey(s) === selectedKey) : -1;
  const activeIndex = foundIndex >= 0 ? foundIndex : null;
  const activeSlice = activeIndex !== null ? slices[activeIndex] : undefined;
  const focusSlice = activeSlice ?? slices[0];

  function handleSliceClick(index: number) {
    const target = slices[index];
    if (!target) return;
    const key = getSliceKey(target);
    setSelectedKey((prev) => (prev === key ? null : key));
  }

  return (
    <div className="px-4 pt-1 pb-4 flex flex-col gap-4">
      {slices.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="Belum ada data pengeluaran"
          description="Tambahkan transaksi pengeluaran untuk melihat grafik rincian kategori."
        />
      ) : (
        <>
          {/* ── Donut + Total Readout Card ───────────────────────────────── */}
          <div className="flex items-center gap-3.5 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3.5 shadow-brutal-md">
            <SvgPieChart
              slices={slices}
              activeIndex={activeIndex}
              onSliceClick={handleSliceClick}
              size={126}
            />

            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-ink-muted">
                Pengeluaran total
              </p>
              <p className="mt-0.5 font-mono text-[18px] font-bold text-ink-primary tabular-nums leading-tight truncate">
                {formatIDR(expenseTotal)}
              </p>

              {focusSlice && (
                <div className="mt-2.5 border-t border-divider pt-2">
                  <p className="text-[11px] font-medium text-ink-muted">
                    {activeSlice ? "Terpilih" : "Terbesar"}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-[2px] border border-ink-primary"
                        style={{ backgroundColor: focusSlice.color }}
                      />
                      <span className="text-xs font-bold text-ink-primary truncate">
                        {focusSlice.label}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-sem-expense tabular-nums shrink-0">
                      {focusSlice.percentage.toFixed(0)}%
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] font-medium text-ink-muted tabular-nums truncate">
                    {formatIDR(focusSlice.value)} ({focusSlice.count} tx)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── Expandable Category Legend Ledger ────────────────────────── */}
          <div>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-ink-primary">
                Rincian kategori
              </h2>
              <span className="text-[11px] font-medium text-ink-muted">
                Ketuk untuk detail
              </span>
            </div>

            <div className="overflow-hidden rounded-[8px] border border-ink-primary bg-surface-card divide-y divide-divider">
              {slices.map((s, i) => {
                const isOpen = activeIndex === i;
                return (
                  <div key={getSliceKey(s)} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => handleSliceClick(i)}
                      aria-expanded={isOpen}
                      className={cn(
                        "flex w-full items-stretch text-left tactile-flat cursor-pointer",
                        isOpen
                          ? "bg-surface-sand text-ink-primary hover:bg-surface-sand"
                          : "bg-surface-card text-ink-primary"
                      )}
                    >
                      <div
                        className="w-1 shrink-0 rounded-none"
                        style={{ backgroundColor: s.color }}
                      />

                      <div className="flex flex-1 min-w-0 items-center gap-3 px-3 py-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-sm font-bold text-ink-primary truncate">
                              {s.label}
                            </span>
                            {s.deltaPercent !== null && (
                              <span
                                className={cn(
                                  "shrink-0 rounded-[4px] border border-ink-primary bg-surface-card px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums leading-none",
                                  s.deltaPercent > 0
                                    ? "text-sem-expense"
                                    : s.deltaPercent < 0
                                      ? "text-sem-income"
                                      : "text-ink-muted"
                                )}
                              >
                                {s.deltaPercent > 0 ? `+${s.deltaPercent}%` : `${s.deltaPercent}%`}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] font-medium text-ink-muted truncate">
                            {s.count} transaksi, rata-rata {formatIDR(s.average)}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-mono text-sm font-bold text-ink-primary tabular-nums">
                            {formatIDR(s.value)}
                          </p>
                          <p className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                            {s.percentage.toFixed(0)}%
                          </p>
                        </div>

                        {isOpen ? (
                          <ChevronUp size={16} strokeWidth={2.25} className="text-ink-primary shrink-0" />
                        ) : (
                          <ChevronDown size={16} strokeWidth={2.25} className="text-ink-muted shrink-0" />
                        )}
                      </div>
                    </button>

                    {/* Child rows sit on bg-surface-card (#F8F7F1) for WCAG AA expense contrast */}
                    {isOpen && s.transactions.length > 0 && (
                      <div className="border-t border-divider bg-surface-card divide-y divide-divider">
                        {s.transactions.map((tx) => (
                          <button
                            key={tx.id}
                            type="button"
                            onClick={() => onTransactionClick?.(tx)}
                            className="flex w-full items-stretch text-left tactile-flat cursor-pointer bg-surface-card"
                          >
                            <div className="ml-4 my-2 w-0.5 shrink-0 rounded-none bg-divider" />
                            <div className="flex flex-1 min-w-0 items-center justify-between gap-3 px-3 py-2.5">
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-ink-primary truncate">
                                  {tx.description || s.label}
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                                  {format(parseLocalDate(tx.date), "d MMM yyyy", { locale: idLocale })}
                                </p>
                              </div>
                              <span className="font-mono text-xs font-bold text-sem-expense tabular-nums shrink-0">
                                -{formatIDR(tx.amount)}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
