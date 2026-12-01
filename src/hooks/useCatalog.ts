import { useEffect, useState } from "react";
import { seedBranches, seedServices } from "../data/seed";
import { appointmentsService } from "../services/appointmentsService";
import type { Branch, Service } from "../types";

export interface Catalog {
  branches: Branch[];
  services: Service[];
  loading: boolean;
  error: string | null;
}

/** Carga sucursales y servicios una sola vez para toda la aplicación. */
export function useCatalog(): Catalog {
  const [branches, setBranches] = useState<Branch[]>(seedBranches);
  const [services, setServices] = useState<Service[]>(seedServices);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([appointmentsService.getBranches(), appointmentsService.getServices()])
      .then(([branchList, serviceList]) => {
        if (!alive) return;
        setBranches(branchList);
        setServices(serviceList);
      })
      .catch((reason: unknown) => {
        if (alive) setError(reason instanceof Error ? reason.message : "No se pudo cargar el catálogo.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return { branches, services, loading, error };
}
