import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AiResponse, DocumentItem } from '../models/dashboard';

@Injectable({ providedIn: 'root' })
export class DocumentService {
  private http = inject(HttpClient);
  list() { return this.http.get<DocumentItem[]>('/api/documents'); }
  upload(file: File, title: string) {
    const body = new FormData();
    body.append('file', file);
    if (title.trim()) body.append('title', title.trim());
    return this.http.post<DocumentItem>('/api/documents', body);
  }
  summarize(id: number) { return this.http.post<AiResponse>(`/api/documents/${id}/summarize`, {}); }
}
