export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export interface Appointment {
  id: number; patientId: number; patientName: string; doctorId: number; doctorName: string;
  startAt: string; endAt: string; status: AppointmentStatus; reason: string | null;
}
export interface AppointmentRequest { patientId: number; doctorId: number | null; startAt: string; endAt: string; reason: string | null; }
