import { AbstractControl, FormArray, FormGroup, ValidationErrors } from '@angular/forms';

export abstract class VariantValidators {

    // El valor no puede repetirse en otra fila del mismo FormArray (ej. dos variantes con el mismo SKU)
    static noRepetido(control: AbstractControl): ValidationErrors | null {
        const valor = String(control.value ?? '').trim().toLowerCase();
        const fila = control.parent;
        const lista = fila?.parent;

        if(!valor || !(fila instanceof FormGroup) || !(lista instanceof FormArray)) return null;

        const campo = Object.keys(fila.controls).find((nombre) => fila.controls[nombre] === control) ?? '';
        const repetido = lista.controls.some((otra) =>
            otra !== fila && String(otra.get(campo)?.value ?? '').trim().toLowerCase() === valor
        );

        return repetido ? { repetido: true } : null;
    }

    // Al corregir una fila, la otra que tenía el mismo valor también debe dejar de marcar error (o empezar a marcarlo).
    // Solo se vuelve a validar el campo cuyo error cambió, por eso no se queda llamándose sin fin.
    static revisarRepetidos(lista: FormArray, campo: string): void {
        for(const fila of lista.controls){
            const control = fila.get(campo);
            if(!control) continue;

            const repetido = VariantValidators.noRepetido(control) !== null;
            if(repetido !== control.hasError('repetido')) control.updateValueAndValidity();
        }
    }

    // Mensaje del primer error del campo, según el texto indicado para cada tipo de error
    static msgError(control: AbstractControl | null, mensajes: Record<string, string>): string {
        const error = Object.keys(control?.errors ?? {})[0];
        return mensajes[error] ?? '';
    }
}
