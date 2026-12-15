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
        className="flex items-center gap-3 self-start cursor-pointer"
      >
        <div
          className={cn(
            "w-10 h-6 rounded-full border-[1.5px] border-ink-primary relative transition-colors",
            useItemDetails ? "bg-brand-lime" : "bg-surface-card"
          )}
        >
          <div
            className={cn(
              "absolute top-0.5 bottom-0.5 w-4 rounded-full border-[1.5px] border-ink-primary bg-surface-card transition-all",
              useItemDetails ? "left-[19px]" : "left-0.5"
            )}
          />
        </div>
        <span className="text-xs font-bold uppercase tracking-[0.04em] text-ink-primary">
          Gunakan Detail Barang
        </span>
      </button>

      {useItemDetails && (
        <div className="flex flex-col gap-3 pl-3.5 border-l-2 border-ink-primary mt-1">
          {items.map((item, idx) => (
            <div key={idx} className="flex gap-2 items-start">
              <div className="flex-1 flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="Nama barang..."
                  value={item.name}
                  onChange={(e) => {
                    const newItems = [...items];
                    newItems[idx].name = e.target.value;
                    onItemsChange(newItems);
                  }}
                  className="w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card px-3 py-2 text-xs font-medium text-ink-primary placeholder:text-ink-muted/60 shadow-brutal-sm outline-none transition-all duration-75 focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]"
                />
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-ink-muted">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={item.price}
                    onChange={(e) => {
                      const newItems = [...items];
                      newItems[idx].price = formatRupiah(e.target.value);
                      onItemsChange(newItems);
                    }}
                    className="w-full rounded-[6px] border-[1.5px] border-ink-primary bg-surface-card pl-8 pr-3 py-2 font-mono text-xs font-bold text-ink-primary tabular-nums placeholder:text-ink-muted/60 shadow-brutal-sm outline-none transition-all duration-75 focus:translate-x-[1px] focus:translate-y-[1px] focus:shadow-[1px_1px_0px_0px_#111111]"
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
                className="p-2 rounded-[6px] border-[1.5px] border-ink-primary bg-sem-expense text-white tactile-sm mt-0.5 shrink-0 cursor-pointer"
              >
                <Trash2 size={16} strokeWidth={2.5} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => onItemsChange([...items, { name: "", price: "" }])}
            className="self-start flex items-center gap-1.5 mt-1 px-3 py-2 rounded-[8px] border-[1.5px] border-ink-primary bg-surface-card text-ink-primary tactile-sm text-xs font-bold cursor-pointer"
          >
            <Plus size={14} strokeWidth={2.5} />
            Tambah Item
          </button>
        </div>
      )}
    </div>
  );
}
