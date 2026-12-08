import { Component, ElementRef, OnDestroy, effect, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';
import { DashboardStats } from '../../core/models/dashboard';
import { StatCard } from '../../shared/components/stat-card';
import { Loading } from '../../shared/components/loading';
import { errorMessage } from '../../core/util';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, StatCard, Loading],
  template: `
    <div class="page">
      <div class="page-head"><div>
        <h1>Welcome back, {{ firstName() }}</h1>
        <p>Overview of your healthcare operations</p>
      </div></div>

      @if (error()) { <p class="error-text" role="alert">{{ error() }}</p> }
      @if (!stats() && !error()) { <app-loading /> }
      @if (stats(); as s) {
        <div class="grid-stats">
          <app-stat-card label="Total patients" [value]="s.totalPatients" color="#167d83" />
          <app-stat-card label="Appointments (week)" [value]="s.appointmentsThisWeek" color="#4a6fd0" />
          <app-stat-card label="Doctors" [value]="s.totalDoctors" color="#8a63c4" />
          <app-stat-card label="AI tasks" [value]="s.aiTasks" color="#d08a3f" />
        </div>

        <div class="grid-2">
          <div class="card">
            <h2>Weekly appointments</h2>
            <div class="chart"><canvas #chart role="img" aria-label="Rendez-vous par jour de la semaine"></canvas></div>
          </div>
          <div class="card ai">
            <h2>AI Assistant</h2>
            <div class="bubble">How can I help you today?<small>Administrative support only</small></div>
            <p class="muted small">Résumés de documents, rappels de rendez-vous et rapports. Chaque proposition est un brouillon à valider.</p>
            <a class="btn btn-primary" routerLink="/ai-assistant">Open assistant</a>
          </div>
        </div>

        <div class="card">
          <h2>Upcoming appointments</h2>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Patient</th><th>Doctor</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                @for (a of s.upcoming; track a.id) {
                  <tr>
                    <td>{{ a.patientName }}</td><td>{{ a.doctorName }}</td>
                    <td>{{ a.startAt | date: 'EEE d MMM, HH:mm' }}</td>
                    <td><span class="badge" [class]="'badge ' + a.status">{{ a.status }}</span></td>
                  </tr>
                } @empty { <tr><td colspan="4" class="empty">Aucun rendez-vous à venir</td></tr> }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .chart { position: relative; height: 240px; }
    .bubble { background: var(--teal-soft); border-radius: 10px; padding: 12px 14px; font-size: 14px; color: var(--ink); margin-bottom: 12px; }
    .bubble small { display: block; color: var(--teal); font-weight: 600; margin-top: 2px; font-size: 12px; }
    .small { font-size: 13px; line-height: 1.5; margin: 0 0 16px; }
    .ai { display: flex; flex-direction: column; } .ai .btn { margin-top: auto; }
  `
})
export class Dashboard implements OnDestroy {
  private api = inject(DashboardService);
  private auth = inject(AuthService);
  stats = signal<DashboardStats | null>(null);
  error = signal('');
  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('chart');
  private chart?: Chart;

  firstName() { return (this.auth.user()?.fullName ?? '').split(' ')[0]; }

  constructor() {
    this.api.stats().subscribe({ next: s => this.stats.set(s), error: e => this.error.set(errorMessage(e)) });
    effect(() => {
      const s = this.stats();
      const el = this.canvas()?.nativeElement;
      if (!s || !el) return;
      this.chart?.destroy();
      this.chart = new Chart(el, {
        type: 'bar',
        data: { labels: s.weekly.map(d => d.label), datasets: [{ label: 'Appointments', data: s.weekly.map(d => d.count), backgroundColor: '#4d9a9e', borderRadius: 6, maxBarThickness: 38 }] },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: '#eef2f6' } }, x: { grid: { display: false } } }
        }
      });
    });
  }

  ngOnDestroy() { this.chart?.destroy(); }
}
