export interface Doctor { id: number; firstName: string; lastName: string; specialty: string; email: string | null; phone: string | null; active: boolean; }
export type DoctorRequest = Omit<Doctor, 'id' | 'active'>;
