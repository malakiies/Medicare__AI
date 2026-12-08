import { Component, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { PatientService } from '../../core/services/patient.service';
import { AuthService } from '../../core/services/auth.service';
import { Patient } from '../../core/models/patient';
import { ConfirmDialog } from '../../shared/components/confirm-dialog';
import { Loading } from '../../shared/components/loading';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-patient-details',
  imports: [DatePipe, RouterLink, Loading],
  template: `
    <div class="page narrow">
      @if (error()) {
        <div class="card"><p class="error-text" role="alert">{{ error() }}</p><a class="btn btn-ghost" routerLink="/patients">Retour</a></div>
      } @else if (!patient()) { <app-loading /> }
      @else if (patient(); as p) {
        <div class="page-head">
          <div><h1>{{ p.firstName }} {{ p.lastName }}</h1><p>Dossier administratif #{{ p.id }}</p></div>
          <div class="row">
            <a class="btn btn-ghost" routerLink="/patients">Back</a>
            @if (auth.hasRole('ADMIN', 'SECRETARY')) {
              <a class="btn btn-ghost" [routerLink]="['/patients', p.id, 'edit']">Edit</a>
              <button class="btn btn-danger" type="button" (click)="archive(p)">Archive</button>
            }
          </div>
        </div>
        <div class="card"><dl>
          <dt>Birth date</dt><dd>{{ p.birthDate ? (p.birthDate | date: 'dd/MM/yyyy') : '—' }}</dd>
          <dt>Phone</dt><dd>{{ p.phone || '—' }}</dd>
          <dt>Email</dt><dd>{{ p.email || '—' }}</dd>
          <dt>Primary doctor</dt><dd>{{ p.primaryDoctorName || '—' }}</dd>
        </dl></div>
      }
    </div>
  `,
  styles: `
    .narrow { max-width: 760px; } .row { display: flex; gap: 10px; }
    dl { display: grid; grid-template-columns: 160px 1fr; gap: 14px 16px; margin: 0; }
    dt { color: var(--muted); font-weight: 600; font-size: 14px; } dd { margin: 0; font-weight: 600; }
  `
})
export class PatientDetails {
  id = input.required<string>();
  private api = inject(PatientService);
  private dialog = inject(MatDialog);
  private router = inject(Router);
  auth = inject(AuthService);
  patient = signal<Patient | null>(null);
  error = signal('');

  constructor() {
    queueMicrotask(() => this.api.get(+this.id()).subscribe({
      next: p => this.patient.set(p),
      error: e => this.error.set(e.status === 403 ? 'Vous n\'avez pas accès à ce dossier.' : errorMessage(e))
    }));
  }

  archive(p: Patient) {
    this.dialog.open(ConfirmDialog, { data: { title: 'Archiver le dossier', message: `Archiver ${p.firstName} ${p.lastName} ?`, confirmLabel: 'Archiver', danger: true } })
      .afterClosed().subscribe(ok => ok && this.api.archive(p.id).subscribe({
        next: () => this.router.navigate(['/patients']),
        error: e => this.error.set(errorMessage(e))
      }));
  }
}
