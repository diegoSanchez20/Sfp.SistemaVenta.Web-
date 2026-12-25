import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { startWith, switchMap } from 'rxjs';

@Component({
  selector: 'app-general-textarea',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './general-textarea.html',
  styleUrl: './general-textarea.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralTextarea {
  readonly fGroup = input.required<FormGroup>();
  readonly controlName = input.required<string>();
  readonly label = input('');
  readonly placeholder = input('');
  // Alto inicial en líneas; el usuario puede estirarlo
  readonly rows = input(3);
  // Si se indica, limita el texto y muestra el contador de caracteres (ej. 90 / 5000)
  readonly maxLength = input<number | null>(null);
  readonly errorMessage = input('');

  // El FormControl se busca dentro del FormGroup con el nombre recibido
  protected readonly control = computed(() => {
    const control = this.fGroup().get(this.controlName());

    if (!(control instanceof FormControl)) {
      throw new Error(`app-general-textarea: el FormGroup no tiene un control llamado "${this.controlName()}"`);
    }

    return control;
  });

  // Emite cada vez que el control cambia (valor, validez, touched...).
  // Así el componente se actualiza solo, aunque el padre llame a markAllAsTouched().
  private readonly cambios = toSignal(
    toObservable(this.control).pipe(switchMap((control) => control.events.pipe(startWith(null)))),
  );

  protected readonly cantidad = computed(() => {
    this.cambios();

    return String(this.control().value ?? '').length;
  });

  protected readonly mostrarError = computed(() => {
    this.cambios();
    const control = this.control();

    return control.invalid && control.touched;
  });
}
