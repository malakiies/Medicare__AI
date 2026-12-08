import { Component, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { UserAccount } from '../../core/models/user';
import { UserForm } from './user-form';
import { Loading } from '../../shared/components/loading';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-user-management',
  imports: [Loading],
  template: `
    <div class="page">
      <div class="page-head"><div><h1>Users</h1><p>Comptes et rôles (ADMIN, DOCTOR, SECRETARY)</p></div>
        <button class="btn btn-primary" type="button" (click)="add()"><span class="icon">person_add</span> Add user</button></div>
      @if (loading()) { <app-loading /> }
      <div class="card"><div class="table-wrap"><table class="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (u of users(); track u.id) {
            <tr><td><strong>{{ u.fullName }}</strong></td><td>{{ u.email }}</td>
              <td><span class="badge" [class]="'badge ' + u.role">{{ u.role }}</span></td>
              <td><span class="badge" [class]="u.active ? 'badge CONFIRMED' : 'badge off'">{{ u.active ? 'Active' : 'Disabled' }}</span></td>
              <td><div class="actions">
                @if (u.email !== auth.user()?.email) {
                  <button class="btn btn-sm" [class.btn-danger]="u.active" [class.btn-ghost]="!u.active" type="button" (click)="toggle(u)">{{ u.active ? 'Disable' : 'Enable' }}</button>
                }
              </div></td></tr>
          }
        </tbody>
      </table></div></div>
    </div>
  `
})
export class UserManagement {
  private api = inject(UserService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  auth = inject(AuthService);
  users = signal<UserAccount[]>([]);
  loading = signal(true);

  constructor() { this.load(); }

  load() {
    this.api.list().subscribe({
      next: u => { this.users.set(u); this.loading.set(false); },
      error: e => { this.loading.set(false); this.snack.open(errorMessage(e), 'OK', { duration: 5000 }); }
    });
  }

  add() { this.dialog.open(UserForm).afterClosed().subscribe(u => u && this.load()); }

  toggle(u: UserAccount) {
    this.api.setActive(u.id, !u.active).subscribe({
      next: () => this.load(),
      error: e => this.snack.open(errorMessage(e), 'OK', { duration: 5000 })
    });
  }
}
