import { Injectable, computed, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import Keycloak from 'keycloak-js';
import { UserRole } from '../models/common.model';
import { UserResponse } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly keycloak = inject(Keycloak);

  readonly currentUser = signal<UserResponse | null>(null);
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly userRole = computed(() => this.currentUser()?.role ?? null);
  readonly isHero = computed(() => this.userRole() === UserRole.HERO);
  readonly isCustomer = computed(() => this.userRole() === UserRole.CUSTOMER);
  readonly isAdmin = computed(() => this.userRole() === UserRole.ADMIN);
  readonly userId = computed(() => this.currentUser()?.id ?? null);

  async login(): Promise<void> {
    await this.keycloak.login();
  }

  async logout(): Promise<void> {
    this.currentUser.set(null);
    await this.keycloak.logout({ redirectUri: window.location.origin });
  }

  async register(): Promise<void> {
    await this.keycloak.register();
  }

  async syncUser(): Promise<UserResponse> {
    const user = await firstValueFrom(
      this.http.post<UserResponse>(`${environment.apiUrl}/auth/sync`, {})
    );
    this.currentUser.set(user);
    return user;
  }

  async loadCurrentUser(): Promise<void> {
    try {
      const user = await firstValueFrom(
        this.http.get<UserResponse>(`${environment.apiUrl}/users/me`)
      );
      this.currentUser.set(user);
    } catch {
      this.currentUser.set(null);
    }
  }

  getToken(): string | undefined {
    return this.keycloak.token;
  }

  isLoggedIn(): boolean {
    return this.keycloak.authenticated ?? false;
  }
}
