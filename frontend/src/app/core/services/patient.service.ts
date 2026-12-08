import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Page, Patient, PatientRequest } from '../models/patient';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private url = '/api/patients';
  list(q: string, page: number, size: number) {
    let params = new HttpParams().set('page', page).set('size', size);
    if (q.trim()) params = params.set('q', q.trim());
    return this.http.get<Page<Patient>>(this.url, { params });
  }
  get(id: number) { return this.http.get<Patient>(`${this.url}/${id}`); }
  create(r: PatientRequest) { return this.http.post<Patient>(this.url, r); }
  update(id: number, r: PatientRequest) { return this.http.put<Patient>(`${this.url}/${id}`, r); }
  archive(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
