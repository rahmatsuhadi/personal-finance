import { handleOfflineQuery } from "@/lib/ai/offline/offlineResponder";

export async function generateResponse(query: string): Promise<string> {
  const result = await handleOfflineQuery(query);
  return result.handled ? result.text : "__LOCAL_FALLBACK__";
}
