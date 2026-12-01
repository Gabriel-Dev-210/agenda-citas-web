import { useEffect, useState } from "react";

interface SmartImageProps {
  /** URL de la imagen. Si falta o falla, se muestra el monograma E&N. */
  src?: string;
  alt: string;
  className?: string;
}

type ImageStatus = "loading" | "loaded" | "failed";

/**
 * Imagen con estados: shimmer mientras carga, fade-in al terminar y un respaldo
 * de marca (monograma E&N) si no hay URL o la imagen no se puede cargar.
 */
export function SmartImage({ src, alt, className = "" }: SmartImageProps) {
  const [status, setStatus] = useState<ImageStatus>(src ? "loading" : "failed");

  // Si cambia la URL, reiniciamos el ciclo de carga.
  useEffect(() => {
    setStatus(src ? "loading" : "failed");
  }, [src]);

  return (
    <div className={`smart-image smart-image--${status} ${className}`.trim()}>
      {status === "failed" || !src ? (
        <div className="smart-image__fallback" role="img" aria-label={alt}>
          <span className="smart-image__monogram" aria-hidden="true">E&amp;N</span>
          <span className="smart-image__alt">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
        />
      )}
    </div>
  );
}
