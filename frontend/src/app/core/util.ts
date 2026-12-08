import { HttpErrorResponse } from '@angular/common/http';

/** Message lisible à partir d'une erreur HTTP de l'API. */
export function errorMessage(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    if (e.status === 0) return 'Serveur injoignable';
    if (e.status === 429) return 'Trop de requêtes, réessayez dans une minute';
    const body = e.error as { message?: string; details?: string[] } | null;
    const detail = body?.details?.length ? ` (${body.details.join(', ')})` : '';
    return (body?.message ?? 'Une erreur est survenue') + detail;
  }
  return 'Une erreur est survenue';
}

const pad = (n: number) => String(n).padStart(2, '0');
/** yyyy-MM-dd en heure locale. */
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Date-heure locale sans fuseau, attendue par l'API (LocalDateTime). */
export const localIso = (d: Date) => `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');
