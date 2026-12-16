import type { Metadata } from "next";
import { getStoreConfig } from "@/modules/settings/service";
import { StoreAppearanceManager } from "@/components/admin/StoreAppearanceManager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Apariencia y Marca",
  description:
    "Configuración white-label de identidad comercial, logotipo, color de acento validado por contraste WCAG y portada principal.",
};

export default async function AdminAppearancePage() {
  const storeConfig = await getStoreConfig();

  return <StoreAppearanceManager initialConfig={storeConfig} />;
}
