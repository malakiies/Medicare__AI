import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Doctor, DoctorRequest } from '../models/doctor';

@Injectable({ providedIn: 'root' })
export class DoctorService {
  private http = inject(HttpClient);
  list() { return this.http.get<Doctor[]>('/api/doctors'); }
  create(r: DoctorRequest) { return this.http.post<Doctor>('/api/doctors', r); }
}
