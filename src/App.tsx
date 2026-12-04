import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { SessionProvider } from "@/lib/session";
import LoginPage from "@/pages/Login";
import SocioPage from "@/pages/Socio";
import AdminPage from "@/pages/Admin";

// Pages only animate in. A route-level exit animation (AnimatePresence
// mode="wait") could stall and leave the screen blank after logging in.
export default function App() {
  return (
    <SessionProvider>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/socio" element={<SocioPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster
        position="top-center"
        richColors
        toastOptions={{ style: { fontFamily: "Manrope, sans-serif", borderRadius: 16 } }}
      />
    </SessionProvider>
  );
}
