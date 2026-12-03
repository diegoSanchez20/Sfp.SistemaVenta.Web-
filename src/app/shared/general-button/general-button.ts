import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ThemePalette } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-general-button',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './general-button.html',
  styleUrl: './general-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralButton {
  readonly text = input('');
  readonly icon = input('save');
  readonly type = input<'button' | 'submit'>('button');
  readonly tooltip = input('Guardar');
  readonly disabled = input(false);
  readonly color = input('primary');
  readonly clicked = output<void>();

  // Font Awesome si empieza por "fa-" o "fa " (ej. "fa-solid fa-xmark", "fa fa-search")
  protected readonly esFontAwesome = computed(() => /^fa[ -]/.test(this.icon()));
}
