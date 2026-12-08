import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

const ALL = ['ADMIN', 'DOCTOR', 'SECRETARY'];
const STAFF = ['ADMIN', 'SECRETARY'];

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login').then(m => m.Login) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/main-layout').then(m => m.MainLayout),
    children: [
      { path: 'dashboard', title: 'Dashboard', canActivate: [roleGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'patients', title: 'Patients', canActivate: [roleGuard], data: { roles: ALL }, loadComponent: () => import('./features/patients/patient-list').then(m => m.PatientList) },
      { path: 'patients/new', title: 'New patient', canActivate: [roleGuard], data: { roles: STAFF }, loadComponent: () => import('./features/patients/patient-form').then(m => m.PatientForm) },
      { path: 'patients/:id/edit', title: 'Edit patient', canActivate: [roleGuard], data: { roles: STAFF }, loadComponent: () => import('./features/patients/patient-form').then(m => m.PatientForm) },
      { path: 'patients/:id', title: 'Patient', canActivate: [roleGuard], data: { roles: ALL }, loadComponent: () => import('./features/patients/patient-details').then(m => m.PatientDetails) },
      { path: 'doctors', title: 'Doctors', canActivate: [roleGuard], data: { roles: ALL }, loadComponent: () => import('./features/doctors/doctor-list').then(m => m.DoctorList) },
      { path: 'appointments', title: 'Appointments', canActivate: [roleGuard], data: { roles: ALL }, loadComponent: () => import('./features/appointments/appointment-list').then(m => m.AppointmentList) },
      { path: 'documents', title: 'Documents', canActivate: [roleGuard], data: { roles: ALL }, loadComponent: () => import('./features/documents/document-list').then(m => m.DocumentList) },
      { path: 'ai-assistant', title: 'AI Assistant', canActivate: [roleGuard], data: { roles: ALL }, loadComponent: () => import('./features/ai/ai-assistant').then(m => m.AiAssistant) },
      { path: 'users', title: 'Users', canActivate: [roleGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./features/users/user-management').then(m => m.UserManagement) },
      { path: 'audit', title: 'Audit log', canActivate: [roleGuard], data: { roles: ['ADMIN'] }, loadComponent: () => import('./features/audit/audit-log').then(m => m.AuditLog) },
      { path: '', pathMatch: 'full', redirectTo: () => inject(Router).parseUrl(inject(AuthService).homeRoute()) }
    ]
  },
  { path: '**', redirectTo: '' }
];
