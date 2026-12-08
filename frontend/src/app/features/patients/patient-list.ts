import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { PatientService } from '../../core/services/patient.service';
import { AuthService } from '../../core/services/auth.service';
import { Patient } from '../../core/models/patient';
import { ConfirmDialog } from '../../shared/components/confirm-dialog';
import { Loading } from '../../shared/components/loading';
import { errorMessage } from '../../core/util';

@Component({
  selector: 'app-patient-list',
  imports: [RouterLink, DatePipe, MatPaginatorModule, Loading],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>Patients</h1><p>{{ total() }} dossier(s) {{ auth.hasRole('DOCTOR') ? 'autorisé(s)' : 'actif(s)' }}</p></div>
        @if (auth.hasRole('ADMIN', 'SECRETARY')) {
          <a class="btn btn-primary" routerLink="/patients/new"><span class="icon">add</span> Add patient</a>
        }
      </div>
      <div class="toolbar">
        <label class="search"><span class="icon muted">search</span>
          <input type="search" placeholder="Search patients..." aria-label="Rechercher un patient" (input)="onSearch($any($event.target).value)" />
        </label>
      </div>
      <div class="card">
        @if (loading()) { <app-loading /> } @else {
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Name</th><th>Birth date</th><th>Phone</th><th>Doctor</th><th></th></tr></thead>
            <tbody>
              @for (p of patients(); track p.id) {
                <tr>
                  <td><a class="name" [routerLink]="['/patients', p.id]">{{ p.firstName }} {{ p.lastName }}</a></td>
                  <td>{{ p.birthDate ? (p.birthDate | date: 'dd/MM/yyyy') : '—' }}</td>
                  <td>{{ p.phone || '—' }}</td>
                  <td>{{ p.primaryDoctorName || '—' }}</td>
                  <td><div class="actions">
                    <a class="btn btn-ghost btn-sm" [routerLink]="['/patients', p.id]">View</a>
                    @if (auth.hasRole('ADMIN', 'SECRETARY')) {
                      <a class="btn btn-ghost btn-sm" [routerLink]="['/patients', p.id, 'edit']">Edit</a>
                      <button class="btn btn-danger btn-sm" type="button" (click)="archive(p)">Archive</button>
                    }
                  </div></td>
                </tr>
              } @empty { <tr><td colspan="5" class="empty">Aucun patient trouvé</td></tr> }
            </tbody>
          </table></div>
        }
        <mat-paginator [length]="total()" [pageSize]="size" [pageIndex]="page()" [pageSizeOptions]="[10, 25, 50]" (page)="onPage($event)" />
      </div>
    </div>
  `,
  styles: `.name { color: var(--navy); font-weight: 700; text-decoration: none; } .name:hover { color: var(--teal); }`
})
export class PatientList {
  private api = inject(PatientService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  auth = inject(AuthService);
  patients = signal<Patient[]>([]);
  total = signal(0);
  page = signal(0);
  loading = signal(true);
  size = 10;
  private q = '';
  private search$ = new Subject<string>();

  constructor() {
    this.load();
    this.search$.pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(v => { this.q = v; this.page.set(0); this.load(); });
  }

  onSearch(v: string) { this.search$.next(v); }
  onPage(e: PageEvent) { this.page.set(e.pageIndex); this.size = e.pageSize; this.load(); }

  load() {
    this.loading.set(true);
    this.api.list(this.q, this.page(), this.size).subscribe({
      next: r => { this.patients.set(r.content); this.total.set(r.totalElements); this.loading.set(false); },
      error: e => { this.loading.set(false); this.snack.open(errorMessage(e), 'OK', { duration: 5000 }); }
    });
  }

  archive(p: Patient) {
    this.dialog.open(ConfirmDialog, { data: { title: 'Archiver le dossier', message: `Archiver ${p.firstName} ${p.lastName} ? Le dossier ne sera plus visible dans la liste active.`, confirmLabel: 'Archiver', danger: true } })
      .afterClosed().subscribe(ok => {
        if (!ok) return;
        this.api.archive(p.id).subscribe({
          next: () => { this.snack.open('Dossier archivé', 'OK', { duration: 3000 }); this.load(); },
          error: e => this.snack.open(errorMessage(e), 'OK', { duration: 5000 })
        });
      });
  }
}
