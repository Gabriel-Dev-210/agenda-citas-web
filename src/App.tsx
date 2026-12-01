import { useCallback, useState } from "react";
import { Branches } from "./components/Branches";
import { BookingSection } from "./components/booking/BookingSection";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { QuickBanner } from "./components/QuickBanner";
import { Services } from "./components/Services";
import { WhatsAppButton } from "./components/WhatsAppButton";
import type { BookingRequest } from "./hooks/useBooking";
import { useCatalog } from "./hooks/useCatalog";

/**
 * Raíz de la aplicación: carga el catálogo una sola vez y conecta todos los
 * botones "Agendar" con el reservador (preselección de sucursal + scroll suave).
 */
export default function App() {
  const catalog = useCatalog();
  const [bookingRequest, setBookingRequest] = useState<BookingRequest | null>(null);

  const handleBook = useCallback((branchId?: string) => {
    setBookingRequest({ branchId, nonce: Date.now() + Math.random() });
    window.requestAnimationFrame(() => {
      document.getElementById("reserva")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  return (
    <>
      <Navbar onBook={handleBook} />
      <main>
        <Hero onBook={handleBook} branch={catalog.branches[0]} />
        <Services services={catalog.services} />
        <Branches branches={catalog.branches} onBook={handleBook} />
        <QuickBanner onBook={handleBook} />
        <BookingSection bookingRequest={bookingRequest} catalog={catalog} />
      </main>
      <Footer onBook={handleBook} />
      <WhatsAppButton />
    </>
  );
}
