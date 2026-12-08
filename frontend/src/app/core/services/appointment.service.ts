import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Appointment, AppointmentRequest, AppointmentStatus } from '../models/appointment';
import { localIso } from '../util';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private http = inject(HttpClient);
  list(from: Date, to: Date) {
    const params = new HttpParams().set('from', localIso(from)).set('to', localIso(to));
    return this.http.get<Appointment[]>('/api/appointments', { params });
  }
  create(r: AppointmentRequest) { return this.http.post<Appointment>('/api/appointments', r); }
  setStatus(id: number, status: AppointmentStatus) { return this.http.patch<Appointment>(`/api/appointments/${id}/status`, { status }); }
}
