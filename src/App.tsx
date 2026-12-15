import { AppNavigator } from "@/navigation/AppNavigator";
import { AuthProvider } from "@/contexts/AuthContext";
import { DesktopGate } from "@/components/templates/DesktopGate";
import { Toaster } from "@/components/ui/sonner";

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <AuthProvider>
      <DesktopGate>
        <AppNavigator />
      </DesktopGate>
      <Toaster />
    </AuthProvider>
  );
}
