import type { Metadata } from "next";
import { OrderDone } from "@/components/checkout/order-done";

export const metadata: Metadata = { title: "Siparişin alındı", robots: { index: false } };

export default function TamamPage() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12 md:px-10 md:py-20">
      <OrderDone />
    </section>
  );
}
