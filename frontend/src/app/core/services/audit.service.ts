import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AuditEntry } from '../models/dashboard';
import { Page } from '../models/patient';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private http = inject(HttpClient);
  list(page: number, size: number) {
    return this.http.get<Page<AuditEntry>>('/api/audit', { params: new HttpParams().set('page', page).set('size', size) });
  }
}
