import { useState, useEffect } from "react";
import { cn, formatIDR } from "@/lib/utils";
import { BarChart3, ChevronDown, ChevronUp } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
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
  size = 220,
}: SvgPieChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const R = size / 2 - 16; // outer radius
  const r = R * 0.52; // inner radius (donut hole)
  const activeR = R + 10; // expanded outer radius for active slice

  if (slices.length === 0) return null;

  let cumulativeAngle = -Math.PI / 2; // start from top

  function polarToXY(angle: number, radius: number) {
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  }

  function describeFullDonut(outerR: number, innerR: number): string {
    return [
      `M ${cx} ${cy - outerR}`,
      `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy + outerR}`,
      `A ${outerR} ${outerR} 0 1 1 ${cx} ${cy - outerR}`,
      `M ${cx} ${cy - innerR}`,
      `A ${innerR} ${innerR} 0 1 0 ${cx} ${cy + innerR}`,
      `A ${innerR} ${innerR} 0 1 0 ${cx} ${cy - innerR}`,
      "Z",
    ].join(" ");
  }

  function describeArc(
    startAngle: number,
    endAngle: number,
    outerR: number,
    innerR: number
  ): string {
    const start = polarToXY(startAngle, outerR);
    const end = polarToXY(endAngle, outerR);
    const startInner = polarToXY(startAngle, innerR);
    const endInner = polarToXY(endAngle, innerR);
    const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

    return [
      `M ${start.x} ${start.y}`,
      `A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
      `L ${endInner.x} ${endInner.y}`,
      `A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${startInner.x} ${startInner.y}`,
      "Z",
    ].join(" ");
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((slice, i) => {
        const angle = (slice.percentage / 100) * 2 * Math.PI;
        const startAngle = cumulativeAngle;
        const endAngle = cumulativeAngle + angle;
        cumulativeAngle = endAngle;

        const isActive = activeIndex === i;
        const outerR = isActive ? activeR : R;
        const isFullCircle = slices.length === 1 || slice.percentage >= 99.99;

        const d = isFullCircle
          ? describeFullDonut(outerR, r)
          : describeArc(startAngle, endAngle, outerR, r);

        return (
          <path
            key={slice.categoryId || i}
            d={d}
            fill={slice.color}
            fillRule={isFullCircle ? "evenodd" : undefined}
            stroke="#111111"
            strokeWidth={isActive ? 2.5 : 1.5}
            style={{ cursor: "pointer", transition: "d 120ms ease" }}
            onClick={() => onSliceClick(i)}
          />
        );
      })}

      {/* Center hole label */}
      <circle
        cx={cx}
        cy={cy}
        r={r - 4}
        fill="#F7F4ED"
        stroke="#111111"
        strokeWidth={1.5}
      />
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#111111"
        fontSize="11"
        fontWeight="700"
        fontFamily="Plus Jakarta Sans, sans-serif"
        style={{ textTransform: "uppercase", letterSpacing: "0.04em" }}
      >
        {activeIndex !== null && slices[activeIndex]
          ? slices[activeIndex].label.split(" ")[0]
          : "TOTAL"}
      </text>
      <text
        x={cx}
        y={cy + 10}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#111111"
        fontSize="11"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {activeIndex !== null && slices[activeIndex]
          ? `${slices[activeIndex].percentage.toFixed(1)}%`
          : `${slices.length} kat`}
      </text>
    </svg>
  );
}

export interface CategoryChartSectionProps {
  slices: PieSlice[];
  expenseTotal: number;
  onTransactionClick?: (tx: Transaction) => void;
}

export function CategoryChartSection({
  slices,
  expenseTotal,
  onTransactionClick,
}: CategoryChartSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Reset active slice when slices change
  useEffect(() => {
    setActiveIndex(null);
  }, [slices]);

  function handleSliceClick(i: number) {
    setActiveIndex(activeIndex === i ? null : i);
  }

  const activeSlice = activeIndex !== null ? slices[activeIndex] : undefined;
  const chartLabel = activeSlice
    ? `${activeSlice.label}: ${formatIDR(activeSlice.value)} (${activeSlice.percentage.toFixed(1)}%)`
    : `Total Pengeluaran: ${formatIDR(expenseTotal)}`;

  return (
    <>
      <div className="flex flex-col items-center px-4 pt-1 pb-4">
        <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted mb-3 self-start">
          Pengeluaran per Kategori
        </p>

        {slices.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="Belum ada data pengeluaran"
            description="Tambahkan transaksi pengeluaran untuk melihat grafik rincian kategori."
            bgColor="bg-ai-violet-surface"
            className="w-full"
          />
        ) : (
          <>
            <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card p-3 shadow-brutal-md mb-3">
              <SvgPieChart
                slices={slices}
                activeIndex={activeIndex}
                onSliceClick={handleSliceClick}
                size={220}
              />
            </div>

            <div className="rounded-[8px] border-[1.5px] border-ink-primary bg-sem-warning-surface px-3.5 py-2 shadow-brutal-sm w-full text-center font-mono text-xs font-bold text-ink-primary tabular-nums">
              {chartLabel}
            </div>
          </>
        )}
      </div>

      {/* ── Category Legend List + Drill-down ───────────────────────────────── */}
      {slices.length > 0 && (
        <div className="px-4 pt-1">
          <p className="text-xs font-bold uppercase tracking-[0.04em] text-ink-muted mb-3">
            Rincian Kategori (Ketuk untuk detail transaksi)
          </p>
          <div className="flex flex-col overflow-hidden rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card shadow-brutal-md divide-y divide-divider">
            {slices.map((s, i) => {
              const isOpen = activeIndex === i;
              return (
                <div key={s.categoryId || s.label} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => handleSliceClick(i)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 text-left tactile-flat cursor-pointer",
                      isOpen
                        ? "bg-[#EFFAC4] text-[#111111]"
                        : "bg-transparent text-ink-primary"
                    )}
                  >
                    <div
                      className="h-3.5 w-3.5 shrink-0 rounded-[4px] border-[1.5px] border-ink-primary"
                      style={{ backgroundColor: s.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold truncate">
                          {s.label}
                        </span>
                        {s.deltaPercent !== null && (
                          <span
                            className={cn(
                              "rounded-full border border-ink-primary px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                              s.deltaPercent > 0
                                ? "bg-sem-expense-surface text-sem-expense"
                                : "bg-sem-income-surface text-sem-income"
                            )}
                          >
                            {s.deltaPercent > 0 ? `+${s.deltaPercent}%` : `${s.deltaPercent}%`}
                          </span>
                        )}
                      </div>
                      <p
                        className={cn(
                          "text-[11px] font-medium mt-0.5",
                          isOpen ? "text-[#111111]/75" : "text-ink-muted"
                        )}
                      >
                        {s.count}x • rata-rata {formatIDR(s.average)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-sm font-bold tabular-nums">
                        {formatIDR(s.value)}
                      </p>
                      <p
                        className={cn(
                          "font-mono text-[11px] font-semibold tabular-nums",
                          isOpen ? "text-[#111111]/75" : "text-ink-muted"
                        )}
                      >
                        {s.percentage.toFixed(0)}%
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp size={16} className="text-[#111111] shrink-0" />
                    ) : (
                      <ChevronDown size={16} className="text-ink-muted shrink-0" />
                    )}
                  </button>

                  {isOpen && s.transactions.length > 0 && (
                    <div className="border-t border-divider bg-surface-canvas divide-y divide-divider">
                      {s.transactions.map((tx) => (
                        <button
                          key={tx.id}
                          type="button"
                          onClick={() => onTransactionClick?.(tx)}
                          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left tactile-flat cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate text-ink-primary">
                              {tx.description || s.label}
                            </p>
                            <p className="font-mono text-[11px] font-medium text-ink-muted tabular-nums">
                              {format(parseLocalDate(tx.date), "d MMM yyyy", { locale: idLocale })}
                            </p>
                          </div>
                          <span className="font-mono text-xs font-bold text-sem-expense tabular-nums shrink-0">
                            -{formatIDR(tx.amount)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
