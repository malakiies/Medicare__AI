import { Appointment } from './appointment';

export interface DashboardStats {
  totalPatients: number; totalDoctors: number; appointmentsToday: number; appointmentsThisWeek: number; aiTasks: number;
  weekly: { label: string; count: number }[]; byStatus: Record<string, number>; upcoming: Appointment[];
}
export interface AiResponse { response: string; requiresHumanValidation: boolean; notice: string; }
export interface DocumentItem { id: number; title: string; fileName: string; sizeBytes: number; uploadedBy: string; createdAt: string; content: string | null; }
export interface AuditEntry { id: number; userEmail: string; action: string; entityType: string | null; entityId: number | null; details: string | null; createdAt: string; }
