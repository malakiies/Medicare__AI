import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Role, UserAccount } from '../models/user';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  list() { return this.http.get<UserAccount[]>('/api/users'); }
  create(r: { email: string; fullName: string; password: string; role: Role }) { return this.http.post<UserAccount>('/api/users', r); }
  setActive(id: number, active: boolean) { return this.http.patch<UserAccount>(`/api/users/${id}/${active ? 'enable' : 'disable'}`, {}); }
}
