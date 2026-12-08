import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AppointmentService } from '../../core/services/appointment.service';
import { AiService } from '../../core/services/ai.service';
import { Appointment, AppointmentStatus } from '../../core/models/appointment';
import { Calendar } from './calendar';
import { AppointmentForm } from './appointment-form';
import { Loading } from '../../shared/components/loading';
import { errorMessage, ymd } from '../../core/util';

@Component({
  selector: 'app-appointment-list',
  imports: [DatePipe, Calendar, Loading],
  template: `
    <div class="page">
      <div class="page-head">
        <div><h1>Appointments</h1><p>Calendrier, créneaux et statuts</p></div>
        <button class="btn btn-primary" type="button" (click)="add()"><span class="icon">add</span> New appointment</button>
      </div>
      <div class="split">
        <div class="card"><app-calendar [month]="month()" [selected]="selected()" [appointments]="items()" (daySelected)="selected.set($event)" (monthChange)="shift($event)" /></div>
        <div class="card">
          <h2>{{ selected() | date: 'EEEE d MMMM yyyy' }}</h2>
          @if (loading()) { <app-loading /> }
          @for (a of dayItems(); track a.id) {
            <div class="slot">
              <div class="time">{{ a.startAt | date: 'HH:mm' }}<small>{{ a.endAt | date: 'HH:mm' }}</small></div>
              <div class="info">
                <strong>{{ a.patientName }}</strong>
                <span class="muted">{{ a.doctorName }}{{ a.reason ? ' · ' + a.reason : '' }}</span>
                <div class="acts">
                  <span class="badge" [class]="'badge ' + a.status">{{ a.status }}</span>
                  @if (a.status === 'PENDING') { <button class="btn btn-ghost btn-sm" type="button" (click)="setStatus(a, 'CONFIRMED')">Confirm</button> }
                  @if (a.status === 'CONFIRMED') { <button class="btn btn-ghost btn-sm" type="button" (click)="setStatus(a, 'COMPLETED')">Complete</button> }
                  @if (a.status === 'PENDING' || a.status === 'CONFIRMED') {
                    <button class="btn btn-danger btn-sm" type="button" (click)="setStatus(a, 'CANCELLED')">Cancel</button>
                    <button class="btn btn-ghost btn-sm" type="button" (click)="reminder(a)">AI reminder</button>
                  }
                </div>
              </div>
            </div>
          } @empty { @if (!loading()) { <p class="empty">Aucun rendez-vous ce jour</p> } }
          @if (draft(); as d) {
            <div class="draft"><strong>Brouillon de rappel (IA)</strong><p>{{ d }}</p><small>À relire et valider par un humain avant tout envoi.</small>
              <button class="btn btn-ghost btn-sm" type="button" (click)="draft.set('')">Fermer</button></div>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .split { display: grid; grid-template-columns: minmax(320px, 1fr) 1fr; gap: 16px; align-items: start; }
    @media (max-width: 900px) { .split { grid-template-columns: 1fr; } }
    .slot { display: flex; gap: 14px; padding: 12px 0; border-bottom: 1px solid #eef2f6; }
    .slot:last-of-type { border-bottom: 0; }
    .time { width: 54px; font-weight: 800; color: var(--navy); } .time small { display: block; color: var(--muted); font-weight: 600; font-size: 12px; }
    .info { display: flex; flex-direction: column; gap: 4px; flex: 1; font-size: 14px; }
    .acts { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 6px; }
    .draft { margin-top: 16px; background: var(--teal-soft); border-radius: 12px; padding: 14px; font-size: 14px; }
    .draft p { white-space: pre-wrap; margin: 8px 0; } .draft small { display: block; color: var(--teal); margin-bottom: 8px; font-weight: 600; }
  `
})
export class AppointmentList {
  private api = inject(AppointmentService);
  private ai = inject(AiService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  month = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  selected = signal(new Date());
  items = signal<Appointment[]>([]);
  loading = signal(true);
  draft = signal('');
  dayItems = computed(() => this.items().filter(a => a.startAt.slice(0, 10) === ymd(this.selected())));

  constructor() { this.load(); }

  load() {
    const m = this.month();
    this.loading.set(true);
    this.api.list(new Date(m.getFullYear(), m.getMonth(), 1), new Date(m.getFullYear(), m.getMonth() + 1, 1)).subscribe({
      next: r => { this.items.set(r); this.loading.set(false); },
      error: e => { this.loading.set(false); this.snack.open(errorMessage(e), 'OK', { duration: 5000 }); }
    });
  }

  shift(delta: number) {
    const m = this.month();
    const next = new Date(m.getFullYear(), m.getMonth() + delta, 1);
    this.month.set(next);
    this.selected.set(next);
    this.load();
  }

  add() {
    this.dialog.open(AppointmentForm, { data: { date: this.selected() } }).afterClosed().subscribe(a => {
      if (!a) return;
      this.snack.open('Rendez-vous planifié', 'OK', { duration: 3000 });
      this.load();
    });
  }

  setStatus(a: Appointment, status: AppointmentStatus) {
    this.api.setStatus(a.id, status).subscribe({
      next: u => this.items.update(list => list.map(x => x.id === u.id ? u : x)),
      error: e => this.snack.open(errorMessage(e), 'OK', { duration: 5000 })
    });
  }

  reminder(a: Appointment) {
    this.snack.open('Génération du brouillon…', undefined, { duration: 2000 });
    this.ai.reminder(a.id).subscribe({
      next: r => this.draft.set(r.response),
      error: e => this.snack.open(errorMessage(e), 'OK', { duration: 5000 })
    });
  }
}
