import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "sonner";
import { SessionProvider } from "@/lib/session";
import LoginPage from "@/pages/Login";
import SocioPage from "@/pages/Socio";
import AdminPage from "@/pages/Admin";

export default function App() {
  const location = useLocation();
  return (
    <SessionProvider>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LoginPage />} />
          <Route path="/socio" element={<SocioPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      <Toaster
        position="top-center"
        richColors
        toastOptions={{ style: { fontFamily: "Manrope, sans-serif", borderRadius: 16 } }}
      />
    </SessionProvider>
  );
}
