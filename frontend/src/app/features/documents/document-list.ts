import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DocumentService } from '../../core/services/document.service';
import { AuthService } from '../../core/services/auth.service';
import { DocumentItem } from '../../core/models/dashboard';
import { Loading } from '../../shared/components/loading';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-document-list',
  imports: [DatePipe, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Documents</h1><p>Documents administratifs fictifs (.txt, .md — 200 Ko max)</p></div></div>
      @if (auth.hasRole('ADMIN', 'SECRETARY')) {
        <div class="card up">
          <input class="title" type="text" placeholder="Titre (optionnel)" #title aria-label="Titre du document" />
          <input type="file" accept=".txt,.md" #file aria-label="Fichier à importer" />
          <button class="btn btn-primary" type="button" [disabled]="uploading()" (click)="upload(file, title)"><span class="icon">upload</span> Import</button>
        </div>
      }
      @if (loading()) { <app-loading /> }
      <div class="card">
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Title</th><th>File</th><th>Size</th><th>Uploaded</th><th></th></tr></thead>
          <tbody>
            @for (d of docs(); track d.id) {
              <tr><td><strong>{{ d.title }}</strong></td><td>{{ d.fileName }}</td><td>{{ (d.sizeBytes / 1024).toFixed(1) }} Ko</td>
                <td>{{ d.createdAt | date: 'dd/MM/yyyy HH:mm' }}<br><span class="muted">{{ d.uploadedBy }}</span></td>
                <td><div class="actions"><button class="btn btn-ghost btn-sm" type="button" [disabled]="busy() === d.id" (click)="summarize(d)"><span class="icon">smart_toy</span> Summarize</button></div></td></tr>
            } @empty { <tr><td colspan="5" class="empty">Aucun document</td></tr> }
          </tbody>
        </table></div>
      </div>
      @if (summary(); as s) {
        <div class="card sum"><h2>Résumé — {{ s.title }}</h2><p>{{ s.text }}</p><small>Brouillon IA — à relire et valider par un humain.</small></div>
      }
    </div>
  `,
  styles: `
    .up { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-bottom: 16px; }
    .title { flex: 1; min-width: 200px; border: 1px solid #cdd7e2; border-radius: 10px; padding: 10px 12px; font: 14px 'Manrope', sans-serif; }
    .sum { margin-top: 16px; background: var(--teal-soft); border-color: #c9e3e4; } .sum p { white-space: pre-wrap; line-height: 1.6; margin: 0 0 10px; } .sum small { color: var(--teal); font-weight: 600; }
    .card + .card { margin-top: 0; }
  `
})
export class DocumentList {
  private api = inject(DocumentService);
  private snack = inject(MatSnackBar);
  auth = inject(AuthService);
  docs = signal<DocumentItem[]>([]);
  loading = signal(true);
  uploading = signal(false);
  busy = signal<number | null>(null);
  summary = signal<{ title: string; text: string } | null>(null);

  constructor() { this.load(); }

  load() {
    this.api.list().subscribe({
      next: d => { this.docs.set(d); this.loading.set(false); },
      error: e => { this.loading.set(false); this.snack.open(errorMessage(e), 'OK', { duration: 5000 }); }
    });
  }

  upload(file: HTMLInputElement, title: HTMLInputElement) {
    const f = file.files?.[0];
    if (!f) { this.snack.open('Choisissez un fichier .txt ou .md', 'OK', { duration: 3000 }); return; }
    this.uploading.set(true);
    this.api.upload(f, title.value).subscribe({
      next: () => { this.uploading.set(false); file.value = ''; title.value = ''; this.snack.open('Document importé', 'OK', { duration: 3000 }); this.load(); },
      error: e => { this.uploading.set(false); this.snack.open(errorMessage(e), 'OK', { duration: 5000 }); }
    });
  }

  summarize(d: DocumentItem) {
    this.busy.set(d.id);
    this.api.summarize(d.id).subscribe({
      next: r => { this.busy.set(null); this.summary.set({ title: d.title, text: r.response }); },
      error: e => { this.busy.set(null); this.snack.open(errorMessage(e), 'OK', { duration: 5000 }); }
    });
  }
}
