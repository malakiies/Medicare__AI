import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Role } from '../models/user';

/** Les rôles autorisés sont déclarés dans `data.roles` de la route. Le contrôle réel reste côté backend. */
export const roleGuard: CanActivateFn = route => {
  const auth = inject(AuthService);
  const roles = (route.data['roles'] ?? []) as Role[];
  return auth.hasRole(...roles) ? true : inject(Router).createUrlTree([auth.homeRoute()]);
};
