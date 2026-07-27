import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ButtonVariant = 'default' | 'outline' | 'ghost' | 'destructive';
export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

/**
 * shadcn/ui-style button primitive: a plain <button> with variant/size
 * classes rather than a Material component wrapper. Mirrors shadcn's
 * "copy the component, own the styles" philosophy translated to Angular.
 */
@Component({
  selector: 'ui-button',
  imports: [],
  templateUrl: './button.html',
  styleUrl: './button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiButton {
  readonly variant = input<ButtonVariant>('default');
  readonly size = input<ButtonSize>('default');
  readonly disabled = input<boolean>(false);
  readonly type = input<'button' | 'submit'>('button');
}
