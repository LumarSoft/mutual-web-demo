import type { Metadata } from "next";
import AdminScreen from "@/screens/Admin";

export const metadata: Metadata = { title: "Administración · Centro de Suboficiales Retirados" };

export default function Page() {
  return <AdminScreen />;
}
