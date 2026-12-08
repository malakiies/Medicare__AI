export interface Patient {
  id: number; firstName: string; lastName: string; birthDate: string | null; phone: string | null;
  email: string | null; archived: boolean; primaryDoctorId: number | null; primaryDoctorName: string | null;
}
export interface PatientRequest {
  firstName: string; lastName: string; birthDate: string | null; phone: string | null;
  email: string | null; primaryDoctorId: number | null;
}
export interface Page<T> { content: T[]; page: number; size: number; totalElements: number; totalPages: number; }
