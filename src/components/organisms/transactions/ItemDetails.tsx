import { Trash2, Plus } from "lucide-react";
import { cn, formatRupiah } from "@/lib/utils";

interface ItemDetailsProps {
  useItemDetails: boolean;
  onUseItemDetailsChange: (val: boolean) => void;
  items: Array<{ name: string; price: string }>;
  onItemsChange: (items: Array<{ name: string; price: string }>) => void;
}

export function ItemDetails({
  useItemDetails,
  onUseItemDetailsChange,
  items,
  onItemsChange,
}: ItemDetailsProps) {
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        aria-pressed={useItemDetails}
        onClick={() => {
          const nextVal = !useItemDetails;
          onUseItemDetailsChange(nextVal);
          if (nextVal && items.length === 0) {
            onItemsChange([{ name: "", price: "" }]);
          }
        }}
        className="flex items-center justify-between gap-3 rounded-[8px] border border-ink-primary bg-surface-card px-3.5 py-2.5 cursor-pointer tactile-flat"
      >
        <span className="text-xs font-semibold text-ink-primary">
          Gunakan rincian barang
        </span>
        <div
          className={cn(
            "w-10 h-6 rounded-full border-[1.5px] border-ink-primary relative shrink-0 transition-colors",
            useItemDetails ? "bg-brand-lime" : "bg-surface-canvas"
          )}
        >
          <div
            className={cn(
              "absolute top-0.5 bottom-0.5 w-4 rounded-full border-[1.5px] border-ink-primary bg-surface-card transition-all",
              useItemDetails ? "left-[19px]" : "left-0.5"
            )}
          />
        </div>
      </button>

      {useItemDetails && (
        <div className="flex flex-col gap-2.5 pl-3 border-l-[2px] border-divider">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 rounded-[8px] border border-ink-primary bg-surface-card p-2.5"
            >
              <div className="flex-1 min-w-0 flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="Nama barang..."
                  value={item.name}
                  onChange={(e) => {
                    const newItems = [...items];
                    newItems[idx] = { ...newItems[idx], name: e.target.value };
                    onItemsChange(newItems);
                  }}
                  className="w-full rounded-[8px] border border-ink-primary bg-surface-canvas px-3 py-2 text-xs font-medium text-ink-primary placeholder:text-ink-muted/60 outline-none focus:border-[1.5px]"
                />
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-ink-muted select-none">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={item.price}
                    onChange={(e) => {
                      const newItems = [...items];
                      newItems[idx] = {
                        ...newItems[idx],
                        price: formatRupiah(e.target.value),
                      };
                      onItemsChange(newItems);
                    }}
                    className="w-full rounded-[8px] border border-ink-primary bg-surface-canvas pl-8 pr-3 py-2 font-mono text-xs font-bold text-ink-primary tabular-nums placeholder:text-ink-muted/60 outline-none focus:border-[1.5px]"
                  />
                </div>
              </div>
              <button
                type="button"
                aria-label="Hapus item"
                onClick={() => {
                  const newItems = items.filter((_, i) => i !== idx);
                  onItemsChange(newItems);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-[8px] border border-ink-primary bg-surface-card text-sem-expense shrink-0 cursor-pointer tactile-flat"
              >
                <Trash2 size={15} strokeWidth={2.25} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => onItemsChange([...items, { name: "", price: "" }])}
            className="self-start inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-ink-primary bg-surface-card text-ink-primary text-xs font-semibold cursor-pointer tactile-flat"
          >
            <Plus size={14} strokeWidth={2.25} />
            Tambah item
          </button>
        </div>
      )}
    </div>
  );
}
