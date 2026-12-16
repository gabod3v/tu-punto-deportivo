import type { Metadata } from "next";
import { CartPageClient } from "@/components/store/CartPageClient";

export const metadata: Metadata = {
  title: "Carrito de compras",
  description:
    "Revisa tus prendas deportivas seleccionadas, ajusta cantidades con stock en tiempo real y continúa al checkout.",
};

export default function CarritoPage() {
  return <CartPageClient />;
}
