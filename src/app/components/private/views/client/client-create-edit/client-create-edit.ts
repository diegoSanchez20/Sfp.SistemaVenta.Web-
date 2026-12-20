import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ClientService } from '../../../../../services/client.service';
import { DocumentTypesService } from '../../../../../services/document-types.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SectionFormCrud } from '../../../../../shared/section-form-crud/section-form-crud';
import { GeneralInput } from '../../../../../shared/general-input/general-input';
import { GeneralSelect } from '../../../../../shared/general-select/general-select';
import { GeneralButton } from '../../../../../shared/general-button/general-button';
import { lastValueFrom, switchMap } from 'rxjs';
import { SelectOption } from '../../../../../models/responses/select-option';
import { MsgValidators } from '../../../../../utils/msgValidators';
import { Inputs } from '../../../../../utils/inputs';
import { REGEX_EMAIL } from '../../../../../constants/main_constants';
import { ClientCreateRequest } from '../../../../../models/requests/client-create-request';
import { ClientUpdateRequest } from '../../../../../models/requests/client-update-request';
import Swal from 'sweetalert2';
import { ClientGetResponse } from '../../../../../models/responses/client-get-response';

@Component({
  selector: 'app-client-create-edit',
  imports: [
    SectionFormCrud,
    GeneralInput,
    GeneralSelect,
    GeneralButton
  ],
  templateUrl: './client-create-edit.html',
  styleUrl: './client-create-edit.scss',
})
export class ClientCreateEdit {

  private readonly fb = inject(FormBuilder);
  private readonly clientService = inject(ClientService);
  private readonly documentTypesService = inject(DocumentTypesService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  protected readonly tipoDocumentosCombo = signal<SelectOption[]>([]);
  protected readonly tipoDocumento = signal('');

  protected readonly form = this.fb.nonNullable.group({
    id: [''],
    name: [''],
    lastname: [''],
    company_name: [''],
    document_type_id: ['', Validators.required],
    document_number: ['',  Validators.required],
    email: ['',[Validators.required, Validators.pattern(REGEX_EMAIL)]],
    phone: ['',[Validators.required, Validators.minLength(9), Validators.maxLength(9)]],
  });

  protected readonly errorMessages = {
    name:"El nombre es obligatorio",
    lastname:"El apellido es obligatorio",
    company_name:"La razón social es obligatoria",
    document_type_number:"El tipo de documento es obligatorio",
  }

  get numeroDocumentoErrorMsg():string{
    
    let documentTypeId = this.form.get('document_type_id')?.value;

    return MsgValidators.msgErrorNumeroDocumento(this.form,'document_number', documentTypeId);
  }

  get emailErrorMsg():string{
    return MsgValidators.msgErrorEmail(this.form,'email');
  }

  get phoneErrorMsg():string{
    return MsgValidators.msgErrorCelular(this.form,'phone');
  }

  public validarSoloNumero(e:any){
    Inputs.validarSoloNumero(e);
  }

  ngOnInit(): void {
    void this.initData.setTipoDocumentosCombo();
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    if(id){
      this.activatedRoute.params.pipe(
        switchMap(({id}) => this.service.getId(id))
      ).subscribe((res:any) => {
        if(res.status === 200 && res.body){
          this.initData.setFormData(res.body.data);
        }
      })
    }
  }

  protected readonly initData = {
    setTipoDocumentosCombo: async () => {
      const response = await this.service.getComboTipoDocumento();

      if(response.status === 200 && response.body){
        this.tipoDocumentosCombo.set(response.body.data);
      }
    },
    setFormData: (data:any) => {
      console.log('data', data);
      this.form.controls.id.addValidators(Validators.required);
      this.form.controls.id.updateValueAndValidity();
      this.form.patchValue({
        id: String(data.id),
        name: data.name,
        lastname: data.lastname,
        company_name: data.company_name,
        document_type_id: String(data.document_type_id),
        document_number: data.document_number,
        email: data.email,
        phone: data.phone,
      })
      this.onClick.seleccionarTipoDocumento();
    }
  }

  protected readonly onClick = {  
    seleccionarTipoDocumento: () => {
      let documentTypeId = this.form.get('document_type_id')?.value;
      this.tipoDocumento.set(documentTypeId ?? '');

      if(documentTypeId == '1'){
        // dni
        this.form.controls['document_number'].setValidators([
          Validators.required,
          Validators.minLength(8),
          Validators.maxLength(8)
        ]);
        this.form.controls['document_number'].updateValueAndValidity();
        
        this.form.controls['company_name'].setValidators(null);
        this.form.controls['company_name'].updateValueAndValidity();
        this.form.controls['company_name'].setValue('');

        this.form.controls['name'].setValidators(Validators.required);
        this.form.controls['name'].updateValueAndValidity();

        this.form.controls['lastname'].setValidators(Validators.required);
        this.form.controls['lastname'].updateValueAndValidity();

      }else if(documentTypeId == '2'){
        // ruc
        this.form.controls['document_number'].setValidators([
          Validators.required,
          Validators.minLength(11),
          Validators.maxLength(11)
        ]);
        this.form.controls['document_number'].updateValueAndValidity();
        this.form.controls['company_name'].setValidators(Validators.required);
        this.form.controls['company_name'].updateValueAndValidity();

        this.form.controls['name'].setValidators(null);
        this.form.controls['name'].updateValueAndValidity();
        this.form.controls['name'].setValue('');

        this.form.controls['lastname'].setValidators(null);
        this.form.controls['lastname'].updateValueAndValidity();
        this.form.controls['lastname'].setValue('');

      }
    },
    guardar: async() => {
      console.log('form', this.form);
      if(this.form.invalid){
        this.form.markAllAsTouched();
        return;
      }

      const {id, name, lastname, company_name, document_type_id, document_number, email, phone} = this.form.getRawValue();

      if(id == ''){
        // registrar
        let params: ClientCreateRequest = { name, lastname, company_name, document_type_id, document_number, email, phone }
        
        const response = await this.service.create(params);
        if(response.status == 201){
          Swal.fire({
            icon:'success',
            html: `El cliente <strong>${ params.name }</strong> se creó correctamente`,
          })
        }
      }else{
        // editar
        let params: ClientUpdateRequest = { id, name, lastname, company_name, document_type_id, document_number, email, phone}
        
        const response = await this.service.update(params);
        if(response.status == 200){
          Swal.fire({
            icon: 'success',
            html: `El cliente <strong>${ params.name }</strong> se editó correctamente`,
          });
        }
      }

      this.onClick.cancelar();
    },
    cancelar: () => {
      this.router.navigate(['/private/clientes']);
    }
  }


  private readonly service = {
    getComboTipoDocumento: () => lastValueFrom(this.documentTypesService.comboDocumentTypes()),
    create: (params: ClientCreateRequest) => lastValueFrom(this.clientService.create(params)),
    update: (params: ClientUpdateRequest) => lastValueFrom(this.clientService.update(params)),
    getId: (id: number) => lastValueFrom(this.clientService.getId(id)),
  }
}
