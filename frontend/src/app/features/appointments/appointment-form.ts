import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AppointmentService } from '../../core/services/appointment.service';
import { PatientService } from '../../core/services/patient.service';
import { DoctorService } from '../../core/services/doctor.service';
import { AuthService } from '../../core/services/auth.service';
import { Patient } from '../../core/models/patient';
import { Doctor } from '../../core/models/doctor';
import { errorMessage, localIso, ymd } from '../../core/util';

@Component({
  selector: 'app-appointment-form',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>New appointment</h2>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <mat-dialog-content>
        <div class="form-grid">
          <mat-form-field appearance="outline" class="full"><mat-label>Patient</mat-label>
            <mat-select formControlName="patientId" required>
              @for (p of patients(); track p.id) { <mat-option [value]="p.id">{{ p.firstName }} {{ p.lastName }}</mat-option> }
            </mat-select><mat-error>Obligatoire</mat-error></mat-form-field>
          @if (!isDoctor) {
            <mat-form-field appearance="outline" class="full"><mat-label>Doctor</mat-label>
              <mat-select formControlName="doctorId" required>
                @for (d of doctors(); track d.id) { <mat-option [value]="d.id">Dr. {{ d.lastName }} · {{ d.specialty }}</mat-option> }
              </mat-select><mat-error>Obligatoire</mat-error></mat-form-field>
          }
          <mat-form-field appearance="outline"><mat-label>Date</mat-label><input matInput type="date" formControlName="date" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Time</mat-label><input matInput type="time" formControlName="time" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Duration</mat-label>
            <mat-select formControlName="duration">
              @for (m of [15, 30, 45, 60]; track m) { <mat-option [value]="m">{{ m }} min</mat-option> }
            </mat-select></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Reason (administrative)</mat-label><input matInput formControlName="reason" maxlength="200" /></mat-form-field>
        </div>
        @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button class="btn btn-ghost" type="button" mat-dialog-close>Cancel</button>
        <button class="btn btn-primary" type="submit" [disabled]="saving()">Schedule</button>
      </mat-dialog-actions>
    </form>
  `
})
export class AppointmentForm {
  private fb = inject(FormBuilder);
  private api = inject(AppointmentService);
  private ref = inject(MatDialogRef<AppointmentForm>);
  private data = inject<{ date: Date }>(MAT_DIALOG_DATA);
  isDoctor = inject(AuthService).hasRole('DOCTOR');
  patients = signal<Patient[]>([]);
  doctors = signal<Doctor[]>([]);
  saving = signal(false);
  error = signal('');
  form = this.fb.group({
    patientId: [null as number | null, Validators.required],
    doctorId: [null as number | null],
    date: [ymd(this.data.date), Validators.required],
    time: ['09:00', Validators.required],
    duration: [30],
    reason: ['']
  });

  constructor() {
    inject(PatientService).list('', 0, 100).subscribe(r => this.patients.set(r.content));
    if (this.isDoctor) return;
    this.form.controls.doctorId.addValidators(Validators.required);
    inject(DoctorService).list().subscribe(d => this.doctors.set(d));
  }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const start = new Date(`${v.date}T${v.time}:00`);
    const end = new Date(start.getTime() + (v.duration ?? 30) * 60000);
    this.saving.set(true);
    this.api.create({ patientId: v.patientId!, doctorId: this.isDoctor ? null : v.doctorId, startAt: localIso(start), endAt: localIso(end), reason: v.reason || null }).subscribe({
      next: a => this.ref.close(a),
      error: e => { this.saving.set(false); this.error.set(errorMessage(e)); }
    });
  }
}
