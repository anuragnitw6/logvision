import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

/** Shown on Dashboard/Analytics/Reports when no file has been analyzed yet. */
@Component({
  selector: 'app-empty-state',
  imports: [RouterLink, MatButtonModule, MatIconModule],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  readonly message = input<string>('Upload a log file to see your analytics here.');
}
