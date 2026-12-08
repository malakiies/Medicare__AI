import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { DoctorService } from '../../core/services/doctor.service';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-doctor-form',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Add doctor</h2>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <mat-dialog-content>
        <div class="form-grid">
          <mat-form-field appearance="outline"><mat-label>First name</mat-label><input matInput formControlName="firstName" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Last name</mat-label><input matInput formControlName="lastName" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline" class="full"><mat-label>Specialty</mat-label><input matInput formControlName="specialty" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Email</mat-label><input matInput type="email" formControlName="email" /><mat-error>Email invalide</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Phone</mat-label><input matInput formControlName="phone" /></mat-form-field>
        </div>
        @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button class="btn btn-ghost" type="button" mat-dialog-close>Cancel</button>
        <button class="btn btn-primary" type="submit" [disabled]="saving()">Save</button>
      </mat-dialog-actions>
    </form>
  `
})
export class DoctorForm {
  private fb = inject(FormBuilder);
  private api = inject(DoctorService);
  private ref = inject(MatDialogRef<DoctorForm>);
  saving = signal(false);
  error = signal('');
  form = this.fb.nonNullable.group({
    firstName: ['', Validators.required], lastName: ['', Validators.required], specialty: ['', Validators.required],
    email: ['', Validators.email], phone: ['']
  });

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.api.create({ ...v, email: v.email || null, phone: v.phone || null }).subscribe({
      next: d => this.ref.close(d),
      error: e => { this.saving.set(false); this.error.set(errorMessage(e)); }
    });
  }
}
