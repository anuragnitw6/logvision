import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { LogDataStore } from '../../../core/services/log-data-store';
import { UiBadge } from '../../ui/badge/badge';

interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
}

/**
 * Fixed left sidebar navigation — the shadcn/ui dashboard-example layout
 * pattern, adapted to Angular. Exactly 5 destinations, matching the app's
 * 5 top-level routes.
 */
@Component({
  selector: 'app-sidenav',
  imports: [RouterLink, RouterLinkActive, MatIconModule, UiBadge],
  templateUrl: './sidenav.html',
  styleUrl: './sidenav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidenav {
  private readonly logDataStore = inject(LogDataStore);

  readonly hasData = this.logDataStore.hasData;
  readonly uploadResult = this.logDataStore.uploadResult;

  readonly navItems: readonly NavItem[] = [
    { path: '/', label: 'Home', icon: 'home' },
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/analytics', label: 'Analytics', icon: 'bar_chart' },
    { path: '/logs', label: 'Logs', icon: 'table_rows' },
    { path: '/reports', label: 'Reports', icon: 'description' },
  ];
}
