import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UserService } from '../../core/services/user.service';
import { Role } from '../../core/models/user';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>Add user</h2>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <mat-dialog-content>
        <div class="form-grid">
          <mat-form-field appearance="outline" class="full"><mat-label>Full name</mat-label><input matInput formControlName="fullName" required /><mat-error>Obligatoire</mat-error></mat-form-field>
          <mat-form-field appearance="outline" class="full"><mat-label>Email</mat-label><input matInput type="email" formControlName="email" autocomplete="off" required /><mat-error>Email valide requis</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Password</mat-label><input matInput type="password" formControlName="password" autocomplete="new-password" required /><mat-hint>10 caractères minimum</mat-hint><mat-error>10 caractères minimum</mat-error></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Role</mat-label>
            <mat-select formControlName="role">@for (r of roles; track r) { <mat-option [value]="r">{{ r }}</mat-option> }</mat-select></mat-form-field>
        </div>
        @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button class="btn btn-ghost" type="button" mat-dialog-close>Cancel</button>
        <button class="btn btn-primary" type="submit" [disabled]="saving()">Create</button>
      </mat-dialog-actions>
    </form>
  `
})
export class UserForm {
  private fb = inject(FormBuilder);
  private api = inject(UserService);
  private ref = inject(MatDialogRef<UserForm>);
  roles: Role[] = ['ADMIN', 'DOCTOR', 'SECRETARY'];
  saving = signal(false);
  error = signal('');
  form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(10)]],
    role: ['SECRETARY' as Role]
  });

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    this.api.create(this.form.getRawValue()).subscribe({
      next: u => this.ref.close(u),
      error: e => { this.saving.set(false); this.error.set(errorMessage(e)); }
    });
  }
}
