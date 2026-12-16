import type { Metadata } from "next";
import { CheckoutClient } from "@/components/store/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Completa tu dirección de envío, aplica cupones promocionales y confirma tu pedido en Tu Punto Deportivo.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
