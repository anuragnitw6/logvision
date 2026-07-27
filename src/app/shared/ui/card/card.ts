import { ChangeDetectionStrategy, Component } from '@angular/core';

/** shadcn/ui-style card: border + subtle shadow + rounded-lg container. */
@Component({
  selector: 'ui-card',
  imports: [],
  templateUrl: './card.html',
  styleUrl: './card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiCard {}
