import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { AuditService } from '../../core/services/audit.service';
import { AuditEntry } from '../../core/models/dashboard';
import { Loading } from '../../shared/components/loading';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-audit-log',
  imports: [DatePipe, MatPaginatorModule, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Audit log</h1><p>Historique des actions des utilisateurs</p></div></div>
      @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
      <div class="card">
        @if (loading()) { <app-loading /> } @else {
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Date</th><th>User</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
            <tbody>
              @for (l of logs(); track l.id) {
                <tr><td>{{ l.createdAt | date: 'dd/MM/yyyy HH:mm:ss' }}</td><td>{{ l.userEmail }}</td><td><code>{{ l.action }}</code></td>
                  <td>{{ l.entityType || '—' }}{{ l.entityId ? ' #' + l.entityId : '' }}</td><td class="muted">{{ l.details || '' }}</td></tr>
              } @empty { <tr><td colspan="5" class="empty">Aucune entrée</td></tr> }
            </tbody>
          </table></div>
        }
        <mat-paginator [length]="total()" [pageSize]="size" [pageIndex]="page()" [pageSizeOptions]="[20, 50, 100]" (page)="onPage($event)" />
      </div>
    </div>
  `,
  styles: `code { background: var(--bg); padding: 2px 6px; border-radius: 6px; font-size: 12.5px; }`
})
export class AuditLog {
  private api = inject(AuditService);
  logs = signal<AuditEntry[]>([]);
  total = signal(0);
  page = signal(0);
  loading = signal(true);
  error = signal('');
  size = 20;

  constructor() { this.load(); }

  onPage(e: PageEvent) { this.page.set(e.pageIndex); this.size = e.pageSize; this.load(); }

  load() {
    this.loading.set(true);
    this.api.list(this.page(), this.size).subscribe({
      next: r => { this.logs.set(r.content); this.total.set(r.totalElements); this.loading.set(false); },
      error: e => { this.loading.set(false); this.error.set(errorMessage(e)); }
    });
  }
}
