import { Injectable } from '@angular/core';
import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { computed } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { tap, map, finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LoginUserDto } from '../models/user';
im

interface AuthResponse {
  token: string;
}

// What the API puts inside the JWT payload
interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  iat: number; // issued at (seconds since 1970)
  exp: number; // expires at (seconds since 1970)
}


@Injectable({
  providedIn: 'root',
})
export class UserService {

  
  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = 'http://localhost:3010/api/v1/auth'; 

  private tokenKey = 'token';
  token = signal<string | null>(localStorage.getItem(this.tokenKey)); // Initialize the token signal with the value from localStorage
  isLoggedIn = computed(() => !!this.token()); // Computed signal to determine if the user is logged in based on the token

  // new properties to handle token refresh
  private refreshTimer?: ReturnType<typeof setTimeout>;
  private refreshInProgress$?: Observable<string>;

  // Decode the JWT token to extract the payload
  private decodeToken(token: string): TokenPayload {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as TokenPayload;
  }

    private scheduleRefresh(payload: TokenPayload): void {

    const msLeft = payload.exp * 1000 - Date.now();
    const refreshIn = Math.max(msLeft - 30_000, 0); // 30 seconds early

    clearTimeout(this.refreshTimer);
    this.refreshTimer = setTimeout(() => {
      this.refresh().subscribe({ error: () => this.logout() });
    }, refreshIn);
  }


    private setSession(res: AuthResponse): void {
    this._token.set(res.token);
    const payload = this.decodeToken(res.token);
    this._currentUser.set({
      _id : payload.sub,
      name: payload.name,
      email: payload.email});

    this.scheduleRefresh(payload);
  }

  private clearSession(): void {
    clearTimeout(this.refreshTimer);
    this._token.set(null);
    this._currentUser.set(null);
  }


  login(userCredentials: LoginUserDto): Observable<void> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, userCredentials, { withCredentials: true })
      .pipe(
        tap(res => this.setSession(res)),
        map(res => undefined)
      );
  }


  saveToken(token: string) {
    localStorage.setItem(this.tokenKey, token);
    this.token.set(token); // Update the token signal with the new value
  }

  logout(): void {
    this.http
      .post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .subscribe({ error: () => { } });

    this.clearSession();

    this.router.navigate(['/login']);
  }


  refresh(): Observable<string> {
    if (!this.refreshInProgress$) {
      this.refreshInProgress$ = this.http
        .post<AuthResponse>(`${this.apiUrl}/refresh`, {}, { withCredentials: true })
        .pipe(
          tap(res => this.setSession(res)),
          map(res => res.token),
          finalize(() => (this.refreshInProgress$ = undefined)),
          shareReplay(1)
        );
    }
    return this.refreshInProgress$;
  }


  register(registerData: { name: string; email: string; password: string }) {
    return this.http.post<{ token: string }>(`${this.apiUrl}/register`, registerData);
  }


  // changed this so it can figure out if the user is an admin based on the token
private payload = computed(() => {
  const token = this.token();
  if (!token) return null;
  return JSON.parse(atob(token.split('.')[1]));
});

isAdmin = computed(() => this.payload()?.role === 'admin');

getUserId(): string {
  return this.payload()?.sub ?? ''; // keep the same field name you used before
}
}
