import { FormGroup } from '@angular/forms';

export abstract class MsgValidators{
    
    static msgErrorPassword(formControl:FormGroup, control: string) {

        const errors = formControl.get(control)?.errors;

        if(errors?.['required']) return 'La contraseña es obligatoria.'
        else if(errors?.['pattern']) return 'Ingresar solo números.'
        else if(errors?.['minlength']) return 'La contraseña debe tener 8 dígitos.'
        else if(errors?.['maxlength']) return 'El contraseña debe tener 8 dígitos.'
        return '';

    };

    static msgErrorUser(formControl:FormGroup, control: string) {

        const errors = formControl.get(control)?.errors;

        if(errors?.['required']) return 'El usuario es obligatorio.'
        else if(errors?.['minlength']) return 'El usuario debe tener 5 dígitos.'
        else if(errors?.['maxlength']) return 'El usuario debe tener 20 dígitos.'
        return '';

    };

    static msgErrorEmail(formControl:FormGroup, control: string) {

        const errors = formControl.get(control)?.errors;
        if(errors?.['required']) return 'El correo es obligatorio.'
        if(errors?.['pattern']) return 'El valor ingresado no tiene formato de correo.'
        return '';

    };

    static msgErrorCelular(formControl:FormGroup, control: string) {

        const errors = formControl.get(control)?.errors;

        if(errors?.['required']) return 'El número de celular es obligatorio.'
        else if(errors?.['pattern']) return 'Ingresar solo números.'
        else if(errors?.['minlength']) return 'El número de celular debe tener 9 dígitos.'
        else if(errors?.['maxlength']) return 'El número de celular debe tener 9 dígitos.'
        return '';

    };

    static msgErrorNumeroDocumento(formControl:FormGroup, control: string, documentTypeId?: string) {

        const errors = formControl.get(control)?.errors;

        if(errors?.['required']) return 'El número de documento es obligatorio.'
        else if(errors?.['pattern']) return 'Ingresar solo números.'
        else if(errors?.['minlength']) return 'El número de documento debe tener ' + (documentTypeId == '1' ? '8' : '11') + ' dígitos.'
        else if(errors?.['maxlength']) return 'El número de documento debe tener ' + (documentTypeId == '1' ? '8' : '11') + ' dígitos.'
        return '';

    };
}