import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserService } from '../Service/user.service';

export const authGuard: CanActivateFn = (route, state) => {

  const userService = inject(UserService);
  const router = inject(Router);
  

  if (userService.isAuthenticated()) {
    return true;
  } else {
    return router.createUrlTree(['/login'], {
              queryParams: { returnUrl: state.url }});
  }

};