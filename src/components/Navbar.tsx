import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface NavbarProps {
  onBook: (branchId?: string) => void;
}

// Editá este array para cambiar los enlaces del menú (anclas de la landing).
const navLinks = [
  { label: "Servicios", href: "#servicios" },
  { label: "Sucursales", href: "#sucursales" },
  { label: "Agendar", href: "#reserva" },
];

/** Navbar sticky con navegación por anclas y CTA directo al reservador. */
export function Navbar({ onBook }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleBook = () => {
    setOpen(false);
    onBook();
  };

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <div className="container navbar__inner">
        <BrandMark />

        <nav className={`navbar__links ${open ? "navbar__links--open" : ""}`} aria-label="Navegación principal">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <button className="btn btn--primary navbar__cta-mobile" onClick={handleBook}>
            <CalendarDays size={17} /> Agendar cita
          </button>
        </nav>

        <div className="navbar__actions">
          <button className="btn btn--primary navbar__cta" onClick={handleBook}>
            <CalendarDays size={17} /> Agendar cita <ArrowUpRight size={15} />
          </button>
          <button
            className="navbar__toggle"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
