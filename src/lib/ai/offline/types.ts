export type OfflineIntent =
  | "WASTE_ANALYSIS"
  | "SUMMARY"
  | "LIST_TX"
  | "ESTIMATE"
  | "BUDGET_STATUS"
  | "WALLET_BALANCE"
  | "TIPS"
  | "GREETING"
  | "HELP"
  | "UNKNOWN";

export type DatePreset =
  | "today"
  | "yesterday"
  | "this_week"
  | "last_week"
  | "last_n_days"
  | "this_month"
  | "last_month"
  | "specific_month"
  | "this_year";

export interface DateRangeFilter {
  startDate: string; // YYYY-MM-DD (local time)
  endDate: string; // YYYY-MM-DD (local time)
  label: string;
  preset: DatePreset;
}

export interface AmountFilter {
  min?: number;
  max?: number;
}

export type SortOrder = "date_desc" | "amount_desc" | "amount_asc";

export interface ExtractedEntities {
  dateRange: DateRangeFilter;
  hasExplicitDate: boolean;
  amountFilter?: AmountFilter;
  targetAmount?: number;
  categoryId?: string;
  categoryName?: string;
  walletId?: string;
  walletName?: string;
  txType?: "income" | "expense" | "transfer";
  sortBy: SortOrder;
  limit: number;
  searchKeyword?: string;
}

export interface ClassificationResult {
  intent: OfflineIntent;
  confidence: number;
  entities: ExtractedEntities;
}

export interface OfflineQueryResult {
  handled: boolean;
  intent: OfflineIntent;
  confidence: number;
  text: string;
}
