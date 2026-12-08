export type Role = 'ADMIN' | 'DOCTOR' | 'SECRETARY';

export interface AuthUser { email: string; fullName: string; role: Role; }
export interface LoginResponse { token: string; role: Role; email: string; fullName: string; expiresInMs: number; }
export interface UserAccount { id: number; email: string; fullName: string; role: Role; active: boolean; }
