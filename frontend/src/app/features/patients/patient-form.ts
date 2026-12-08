import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { PatientService } from '../../core/services/patient.service';
import { DoctorService } from '../../core/services/doctor.service';
import { Doctor } from '../../core/models/doctor';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-patient-form',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <div class="page narrow">
      <div class="page-head"><div><h1>{{ id() ? 'Edit patient' : 'New patient' }}</h1><p>Utilisez uniquement des données fictives.</p></div></div>
      <form class="card" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <div class="form-grid">
          <mat-form-field appearance="outline"><mat-label>First name</mat-label><input matInput formControlName="firstName" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Last name</mat-label><input matInput formControlName="lastName" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Birth date</mat-label><input matInput type="date" formControlName="birthDate" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Phone</mat-label><input matInput formControlName="phone" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput type="email" formControlName="email" /><mat-error>Email invalide</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Primary doctor</mat-label>
            <mat-select formControlName="primaryDoctorId">
              <mat-option [value]="null">—</mat-option>
              @for (d of doctors(); track d.id) { <mat-option [value]="d.id">Dr. {{ d.firstName }} {{ d.lastName }} · {{ d.specialty }}</mat-option> }
            </mat-select>
          </mat-form-field>
        </div>
        @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
        <div class="row">
          <a class="btn btn-ghost" routerLink="/patients">Cancel</a>
          <button class="btn btn-primary" type="submit" [disabled]="saving()">{{ saving() ? 'Saving…' : 'Save' }}</button>
        </div>
      </form>
    </div>
  `,
  styles: `.narrow { max-width: 760px; } .row { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }`
})
export class PatientForm {
  /** Paramètre de route :id (via withComponentInputBinding). */
  id = input<string>();
  private fb = inject(FormBuilder);
  private api = inject(PatientService);
  private router = inject(Router);
  doctors = signal<Doctor[]>([]);
  saving = signal(false);
  error = signal('');
  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    birthDate: [''],
    phone: [''],
    email: ['', Validators.email],
    primaryDoctorId: [null as number | null]
  });

  constructor() {
    inject(DoctorService).list().subscribe(d => this.doctors.set(d));
    queueMicrotask(() => {
      const id = this.id();
      if (id) this.api.get(+id).subscribe({
        next: p => this.form.patchValue({ ...p, birthDate: p.birthDate ?? '', phone: p.phone ?? '', email: p.email ?? '' }),
        error: e => this.error.set(errorMessage(e))
      });
    });
  }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body = {
      firstName: v.firstName!.trim(), lastName: v.lastName!.trim(), birthDate: v.birthDate || null,
      phone: v.phone || null, email: v.email || null, primaryDoctorId: v.primaryDoctorId
    };
    this.saving.set(true);
    const id = this.id();
    (id ? this.api.update(+id, body) : this.api.create(body)).subscribe({
      next: p => this.router.navigate(['/patients', p.id]),
      error: e => { this.saving.set(false); this.error.set(errorMessage(e)); }
    });
  }
}
