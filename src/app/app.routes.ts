import { Routes } from '@angular/router';

/**
 * All feature routes are lazy-loaded via loadComponent so the initial
 * bundle only contains the shell + upload page. Dashboard/Analytics/Reports
 * (and their chart dependencies) load on demand once a file has been
 * analyzed, per the Performance requirement.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/upload/upload-page/upload-page').then((m) => m.UploadPage),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard-page/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'analytics',
    loadComponent: () =>
      import('./features/analytics/analytics-page/analytics-page').then((m) => m.AnalyticsPage),
  },
  {
    path: 'logs',
    loadComponent: () =>
      import('./features/logs/logs-page/logs-page').then((m) => m.LogsPage),
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./features/reports/reports-page/reports-page').then((m) => m.ReportsPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
