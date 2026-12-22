import { useAuth } from "@/hooks/useAuth";
import { Routes, Route, Navigate } from "react-router-dom";
import { BrandLogo } from "@/components/atoms/BrandLogo";
import { OnboardingScreen } from "@/pages/auth/OnboardingScreen";
import { TabNavigator } from "@/navigation/TabNavigator";
import { HomeScreen } from "@/pages/home/HomeScreen";
import { CalendarScreen } from "@/pages/calendar/CalendarScreen";
import { AddTransactionScreen } from "@/pages/transactions/AddTransactionScreen";
import { StatisticsScreen } from "@/pages/statistics/StatisticsScreen";
import { SettingsScreen } from "@/pages/settings/SettingsScreen";
import { TransactionDetailScreen } from "@/pages/transactions/TransactionDetailScreen";
import { EditTransactionScreen } from "@/pages/transactions/EditTransactionScreen";
import { AIChatbotScreen } from "@/pages/ai-chat/AIChatbotScreen";
import { CategoryListScreen } from "@/pages/categories/CategoryListScreen";
import { BudgetSetupScreen } from "@/pages/budgets/BudgetSetupScreen";
import { BudgetFormScreen } from "@/pages/budgets/BudgetFormScreen";
import { BudgetDetailScreen } from "@/pages/budgets/BudgetDetailScreen";

// ─── AppNavigator ─────────────────────────────────────────────────────────────
// Root conditional router — checks user profile in DB to decide which flow to show.

const APP_SHELL_CLASS =
  "relative mx-auto h-dvh w-full max-w-[430px] overflow-hidden bg-surface-canvas sm:border-x-2 sm:border-ink-primary";

const STACK_OVERLAY_BASE =
  "absolute inset-0 bg-surface-canvas animate-in slide-in-from-right duration-250 ease-out";

export function AppNavigator() {
  const { isLoading, isAuthenticated } = useAuth();

  // Show minimal Swiss loader while DB initializes
  if (isLoading) {
    return (
      <div className={`${APP_SHELL_CLASS} flex items-center justify-center`}>
        <div className="flex items-center gap-3 rounded-[8px] border-2 border-ink-primary bg-surface-card px-5 py-3.5 shadow-brutal-md">
          <BrandLogo size="md" />
          <p className="font-display text-sm font-bold text-ink-primary">
            Memuat...
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated → Onboarding
  if (!isAuthenticated) {
    return (
      <div className={APP_SHELL_CLASS}>
        <Routes>
          <Route path="/onboarding" element={<OnboardingScreen />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </div>
    );
  }

  // Authenticated → Main App with 4-Tab Navigator and full-screen Stack Overlays
  return (
    <div className={APP_SHELL_CLASS}>
      <TabNavigator
        screens={{
          home: <HomeScreen />,
          calendar: <CalendarScreen />,
          stats: <StatisticsScreen />,
          settings: <SettingsScreen />,
        }}
      />

      {/* Stack screens on top of TabNavigator (no bottom TabBar) */}
      <Routes>
        <Route path="/add" element={
          <div className={`${STACK_OVERLAY_BASE} z-[60]`}>
            <AddTransactionScreen />
          </div>
        } />
        <Route path="/transaction/:id" element={
          <div className={`${STACK_OVERLAY_BASE} z-[60]`}>
            <TransactionDetailScreen />
          </div>
        } />
        <Route path="/transaction/edit/:id" element={
          <div className={`${STACK_OVERLAY_BASE} z-[60]`}>
            <EditTransactionScreen />
          </div>
        } />
        <Route path="/settings/categories" element={
          <div className={`${STACK_OVERLAY_BASE} z-[60]`}>
            <CategoryListScreen />
          </div>
        } />
        <Route path="/settings/budgets" element={
          <div className={`${STACK_OVERLAY_BASE} z-[60]`}>
            <BudgetSetupScreen />
          </div>
        } />
        <Route path="/settings/budgets/add" element={
          <div className={`${STACK_OVERLAY_BASE} z-[70]`}>
            <BudgetFormScreen />
          </div>
        } />
        <Route path="/settings/budgets/edit/:id" element={
          <div className={`${STACK_OVERLAY_BASE} z-[70]`}>
            <BudgetFormScreen />
          </div>
        } />
        <Route path="/budgets/:id" element={
          <div className={`${STACK_OVERLAY_BASE} z-[60]`}>
            <BudgetDetailScreen />
          </div>
        } />
        <Route path="/ai-chat" element={
          <div className={`${STACK_OVERLAY_BASE} z-[60]`}>
            <AIChatbotScreen />
          </div>
        } />
      </Routes>
    </div>
  );
}
