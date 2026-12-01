import { getApp, getApps, initializeApp } from "firebase/app";
import {
  addDoc,
  collection,
  getDocs,
  getFirestore,
  query,
  where,
  type DocumentData,
  type Firestore,
} from "firebase/firestore";
import type { Appointment, AppointmentInput, AppointmentsRepository, Branch, Service } from "../types";

type BranchDoc = DocumentData & {
  name: string;
  address: string;
  neighborhood: string;
  city: string;
  openDays: number[];
  openTime: string;
  closeTime: string;
  slotMinutes: number;
  capacity: number;
  mapsUrl: string;
  availabilityLabel: string;
};

function mapBranch(id: string, data: BranchDoc): Branch {
  return {
    id,
    name: data.name,
    address: data.address,
    neighborhood: data.neighborhood ?? "",
    city: data.city ?? "",
    openDays: data.openDays ?? [],
    openTime: (data.openTime ?? "09:00").slice(0, 5),
    closeTime: (data.closeTime ?? "20:00").slice(0, 5),
    slotMinutes: data.slotMinutes ?? 30,
    capacity: data.capacity ?? 1,
    mapsUrl: data.mapsUrl ?? "",
    availabilityLabel: data.availabilityLabel ?? "",
  };
}

export function createFirebaseRepository(): AppointmentsRepository {
  const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  if (!config.apiKey || !config.projectId) {
    throw new Error("Faltan VITE_FIREBASE_API_KEY o VITE_FIREBASE_PROJECT_ID");
  }

  const app = getApps().length ? getApp() : initializeApp(config);
  const db: Firestore = getFirestore(app);

  return {
    async getBranches() {
      const snapshot = await getDocs(collection(db, "branches"));
      return snapshot.docs.map((doc) => mapBranch(doc.id, doc.data() as BranchDoc));
    },

    async getServices() {
      const snapshot = await getDocs(collection(db, "services"));
      return snapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name as string,
          description: (data.description ?? "") as string,
          durationMinutes: (data.durationMinutes ?? 30) as number,
          price: (data.price ?? 0) as number,
        } satisfies Service;
      });
    },

    async getBookedSlots(branchId: string, date: string) {
      const branches = await this.getBranches();
      const capacity = branches.find((branch) => branch.id === branchId)?.capacity ?? 1;

      const snapshot = await getDocs(
        query(
          collection(db, "appointments"),
          where("branchId", "==", branchId),
          where("date", "==", date),
          where("status", "!=", "cancelled"),
        ),
      );
      const counts = new Map<string, number>();
      snapshot.forEach((doc) => {
        const time = String(doc.data().time ?? "").slice(0, 5);
        counts.set(time, (counts.get(time) ?? 0) + 1);
      });
      return [...counts.entries()].filter(([, count]) => count >= capacity).map(([time]) => time);
    },

    async createAppointment(input: AppointmentInput) {
      const booked = await this.getBookedSlots(input.branchId, input.date);
      if (booked.includes(input.time)) {
        throw new Error("Ese horario acaba de ser reservado. Elegí otro, por favor.");
      }

      const payload = {
        branchId: input.branchId,
        date: input.date,
        time: input.time,
        customerName: input.customerName.trim(),
        phone: input.phone.trim(),
        serviceId: input.serviceId,
        notes: input.notes.trim(),
        privacyAccepted: input.privacyAccepted,
        status: "pending" as const,
        createdAt: new Date().toISOString(),
      };
      const reference = await addDoc(collection(db, "appointments"), payload);
      return { ...payload, id: reference.id } satisfies Appointment;
    },
  };
}
