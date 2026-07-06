import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './shell.html',
  styleUrl: './shell.scss'
})
export class ShellComponent {
  navItems = [
    // { label: 'Dashboard',     icon: 'ti-layout-dashboard', route: '/dashboard' },
    { label: 'Truck data',    icon: 'ti-truck',            route: '/trucks' },
    // { label: 'Loading times', icon: 'ti-clock',            route: '/loading-times' },
    { label: 'Schedules',     icon: 'ti-calendar',         route: '/schedules' },
  ];
  constructor(private auth: AuthService, public router: Router) {}
  isActive(route: string) { return this.router.url === route; }
  logout() { this.auth.logout(); this.router.navigate(['/login']); }
}
