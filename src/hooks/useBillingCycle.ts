import { useState, useEffect, useCallback } from "react";
import {
  BILLING_CYCLE_EVENT,
  BILLING_START_DAY_KEY,
  getBillingStartDay,
  setBillingStartDay,
} from "@/lib/dateCycle";

export function useBillingCycle() {
  const [billingStartDay, setDayState] = useState<number>(() => getBillingStartDay());

  useEffect(() => {
    const sync = () => setDayState(getBillingStartDay());

    const handleStorage = (e: StorageEvent) => {
      if (e.key === BILLING_START_DAY_KEY || e.key === null) {
        sync();
      }
    };

    window.addEventListener(BILLING_CYCLE_EVENT, sync);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(BILLING_CYCLE_EVENT, sync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const updateBillingStartDay = useCallback((day: number) => {
    const next = setBillingStartDay(day);
    setDayState(next);
    return next;
  }, []);

  return {
    billingStartDay,
    updateBillingStartDay,
  };
}
