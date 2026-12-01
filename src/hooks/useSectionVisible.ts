import { useEffect, useState } from "react";

/**
 * Indica si una sección (por id) está visible en pantalla en al menos `threshold`
 * de su altura. Devuelve false si el elemento no existe o no hay IntersectionObserver.
 */
export function useSectionVisible(id: string, threshold = 0.35): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const element = document.getElementById(id);
    if (!element) {
      setVisible(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= threshold),
      { threshold: [0, threshold, 1] },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [id, threshold]);

  return visible;
}
