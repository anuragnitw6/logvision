import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'error';

/** shadcn/ui-style badge: small rounded-full label used for chips/status. */
@Component({
  selector: 'ui-badge',
  imports: [],
  templateUrl: './badge.html',
  styleUrl: './badge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiBadge {
  readonly variant = input<BadgeVariant>('secondary');
}
