import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/**
 * Generic stat display card used across the Dashboard. All 8 stat cards
 * (Total Requests, 404 Errors, Bandwidth, etc.) are one instance of this
 * component with different inputs — never one bespoke component per stat.
 */
@Component({
  selector: 'app-stat-card',
  imports: [MatCardModule, MatIconModule],
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly icon = input.required<string>();
  /** Optional semantic tone so, e.g., error counts render in red. */
  readonly tone = input<'default' | 'success' | 'warning' | 'error'>('default');
}
