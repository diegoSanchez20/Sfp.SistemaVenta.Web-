import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CurrencyMaskModule } from 'ng2-currency-mask';
import { startWith, switchMap } from 'rxjs';

// Campo de monto: muestra "S/ 1,499.50" y guarda el número 1499.5.
// El control debe empezar en null (no en ""): con texto vacío la máscara muestra 0.00
@Component({
  selector: 'app-general-currency',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, CurrencyMaskModule],
  templateUrl: './general-currency.html',
  styleUrl: './general-currency.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneralCurrency {
  readonly fGroup = input.required<FormGroup>();
  readonly controlName = input.required<string>();
  readonly label = input('');
  readonly placeholder = input('');
  readonly errorMessage = input('');

  // El sistema solo maneja soles
  protected readonly options = {
    prefix: 'S/ ',
    suffix: '',
    thousands: ',',
    decimal: '.',
    precision: 2,
    align: 'left',
    allowNegative: false,
  };

  // Tope de la base de datos, decimal(10,2): 99,999,999.99
  protected readonly maxLength = 'S/ 99,999,999.99'.length;

  // El FormControl se busca dentro del FormGroup con el nombre recibido
  protected readonly control = computed(() => {
    const control = this.fGroup().get(this.controlName());

    if (!(control instanceof FormControl)) {
      throw new Error(`app-general-currency: el FormGroup no tiene un control llamado "${this.controlName()}"`);
    }

    return control;
  });

  // Emite cada vez que el control cambia (valor, validez, touched...).
  // Así el componente se actualiza solo, aunque el padre llame a markAllAsTouched().
  private readonly cambios = toSignal(
    toObservable(this.control).pipe(switchMap((control) => control.events.pipe(startWith(null)))),
  );

  protected readonly mostrarError = computed(() => {
    this.cambios();
    const control = this.control();

    return control.invalid && control.touched;
  });

  // Al pegar, la máscara solo junta los dígitos ("1150.5" quedaría en 115.05); por eso se lee el monto aquí
  protected pegar(event: ClipboardEvent): void {
    event.preventDefault();

    const texto = (event.clipboardData?.getData('text') ?? '').replace(/[^0-9.,]/g, '').replace(/^\.+/, '');
    // "1150,50" usa la coma como decimal; en "1,150.50" la coma separa los miles
    const limpio = /^\d+,\d{1,2}$/.test(texto) ? texto.replace(',', '.') : texto.replace(/,/g, '');
    const monto = Number(limpio);

    if (!limpio || Number.isNaN(monto) || monto > 99999999.99) return;

    this.control().setValue(Math.round(monto * 100) / 100);
    this.control().markAsDirty();
  }
}
