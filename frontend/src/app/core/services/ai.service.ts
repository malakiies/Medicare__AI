import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AiResponse } from '../models/dashboard';

@Injectable({ providedIn: 'root' })
export class AiService {
  private http = inject(HttpClient);
  private apiUrl = '/api/ai';
  chat(message: string) { return this.http.post<AiResponse>(`${this.apiUrl}/chat`, { message }); }
  summarize(message: string) { return this.http.post<AiResponse>(`${this.apiUrl}/summarize`, { message }); }
  reminder(appointmentId: number) { return this.http.post<AiResponse>(`${this.apiUrl}/reminder/${appointmentId}`, {}); }
  report() { return this.http.post<AiResponse>(`${this.apiUrl}/report`, {}); }
}
