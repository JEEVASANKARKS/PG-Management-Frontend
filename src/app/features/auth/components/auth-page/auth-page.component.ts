import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { PgMockStateService, PortalRole } from '../../../../core/pg-mock-state.service';
import { ThemeSwitcherComponent } from '../../../../shared/components/theme-switcher/theme-switcher.component';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [FormsModule, RouterLink, ThemeSwitcherComponent],
  templateUrl: './auth-page.component.html'
})
export class AuthPageComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly auth = inject(AuthService);
  readonly state = inject(PgMockStateService);
  readonly mode = signal<'login' | 'register' | 'setup'>('login');
  readonly accountType = signal<'Owner / Admin' | 'User'>('Owner / Admin');
  readonly userRole = signal<'Tenant' | 'Manager'>('Tenant');
  readonly email = signal('');
  readonly error = signal('');
  readonly pgName = signal('Nestoria Living');
  readonly description = signal('Thoughtful stays, managed simply.');
  readonly selectedImages = signal<string[]>([]);

  constructor() {
    if (this.route.snapshot.routeConfig?.path === 'register') this.mode.set('register');
    if (this.route.snapshot.routeConfig?.path === 'setup') {
      this.mode.set('setup');
      if (!this.auth.isAuthenticated()) this.auth.signIn('admin@nestoria.local', 'Admin');
      this.pgName.set(this.state.propertyProfile().name);
      this.description.set(this.state.propertyProfile().description);
      this.selectedImages.set(this.state.propertyProfile().images);
    }
  }

  continue(): void {
    if (this.mode() === 'setup') {
      this.state.updatePropertyProfile(this.pgName(), this.description(), this.selectedImages());
      this.goTo('/admin');
      return;
    }
    if (!this.email().trim()) {
      this.error.set('Enter your email address to continue.');
      return;
    }
    this.error.set('');
    const role: PortalRole = this.accountType() === 'Owner / Admin' ? 'Admin' : this.userRole() === 'Manager' && !this.state.features().enableManagers ? 'Tenant' : this.userRole();
    if (this.mode() === 'register' && role === 'Admin') {
      this.auth.signIn(this.email(), role);
      this.goTo('/setup');
      return;
    }
    this.auth.signIn(this.email(), role);
    this.goTo(role === 'Admin' ? '/admin' : role === 'Manager' ? '/manager' : '/tenant');
  }

  skipSetup(): void {
    this.goTo('/admin');
  }

  selectImages(event: Event): void {
    const files = (event.target as HTMLInputElement).files;
    this.selectedImages.set(files ? Array.from(files).map((file) => file.name) : []);
  }

  private goTo(path: string): void {
    void this.router.navigateByUrl(path);
  }
}
