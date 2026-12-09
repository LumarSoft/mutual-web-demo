import type { Metadata } from "next";
import SocioScreen from "@/screens/Socio";

export const metadata: Metadata = { title: "Mi bono · Centro de Suboficiales Retirados" };

export default function Page() {
  return <SocioScreen />;
}
