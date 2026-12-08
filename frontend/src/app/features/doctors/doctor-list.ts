import { Component, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DoctorService } from '../../core/services/doctor.service';
import { AuthService } from '../../core/services/auth.service';
import { Doctor } from '../../core/models/doctor';
import { DoctorForm } from './doctor-form';
import { Loading } from '../../shared/components/loading';
import { errorMessage, initials } from '../../core/util';

@Component({
  selector: 'app-doctor-list',
  imports: [Loading],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>Doctors</h1><p>{{ doctors().length }} médecin(s) actif(s)</p></div>
        @if (auth.hasRole('ADMIN')) { <button class="btn btn-primary" type="button" (click)="add()"><span class="icon">add</span> Add doctor</button> }
      </div>
      @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
      @if (loading()) { <app-loading /> }
      <div class="grid-cards">
        @for (d of doctors(); track d.id) {
          <article class="card doc">
            <span class="avatar" aria-hidden="true">{{ initials(d.firstName + ' ' + d.lastName) }}</span>
            <div><h3>Dr. {{ d.firstName }} {{ d.lastName }}</h3><span class="badge DOCTOR">{{ d.specialty }}</span>
              <p class="muted">{{ d.email || '—' }}<br>{{ d.phone || '' }}</p></div>
          </article>
        }
      </div>
    </div>
  `,
  styles: `
    .doc { display: flex; gap: 14px; align-items: flex-start; }
    .avatar { flex: none; width: 48px; height: 48px; border-radius: 14px; background: var(--teal-soft); color: var(--teal); display: grid; place-items: center; font-weight: 800; }
    h3 { font-size: 16px; color: var(--navy); margin-bottom: 6px; } p { margin: 10px 0 0; font-size: 13px; line-height: 1.5; }
  `
})
export class DoctorList {
  private api = inject(DoctorService);
  private dialog = inject(MatDialog);
  auth = inject(AuthService);
  initials = initials;
  doctors = signal<Doctor[]>([]);
  loading = signal(true);
  error = signal('');

  constructor() { this.load(); }

  load() {
    this.api.list().subscribe({
      next: d => { this.doctors.set(d); this.loading.set(false); },
      error: e => { this.loading.set(false); this.error.set(errorMessage(e)); }
    });
  }

  add() { this.dialog.open(DoctorForm).afterClosed().subscribe(d => d && this.load()); }
}
