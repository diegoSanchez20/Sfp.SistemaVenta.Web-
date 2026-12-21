import { Component, inject, signal } from '@angular/core';
import { SectionFormCrud } from '../../../../../shared/section-form-crud/section-form-crud';
import { GeneralInput } from '../../../../../shared/general-input/general-input';
import { GeneralSelect } from '../../../../../shared/general-select/general-select';
import { GeneralButton } from '../../../../../shared/general-button/general-button';
import { FormBuilder, Validators } from '@angular/forms';
import { PersonService } from '../../../../../services/person.service';
import { DocumentTypesService } from '../../../../../services/document-types.service';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectOption } from '../../../../../models/responses/select-option';
import { REGEX_EMAIL } from '../../../../../constants/main_constants';
import { MsgValidators } from '../../../../../utils/msgValidators';
import { Inputs } from '../../../../../utils/inputs';
import { lastValueFrom, switchMap } from 'rxjs';
import { PersonCreateRequest } from '../../../../../models/requests/person-create-request';
import { PersonUpdateRequest } from '../../../../../models/requests/person-update-request';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-person-create-edit',
  imports: [
    SectionFormCrud,
    GeneralInput,
    GeneralSelect,
    GeneralButton
  ],
  templateUrl: './person-create-edit.html',
  styleUrl: './person-create-edit.scss',
})
export class PersonCreateEdit {

  private readonly fb = inject(FormBuilder);
  private readonly personService = inject(PersonService);
  private readonly documentTypesService = inject(DocumentTypesService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  protected readonly tipoDocumentosCombo = signal<SelectOption[]>([]);
  protected readonly tipoDocumento = signal('');

  protected readonly form = this.fb.nonNullable.group({
    id: [''],
    name: ['', Validators.required],
    lastname: ['',Validators.required],
    document_type_id: ['', Validators.required],
    document_number: ['', [ Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
    email: ['',[Validators.required, Validators.pattern(REGEX_EMAIL)]],
    phone: ['',[Validators.required, Validators.minLength(9), Validators.maxLength(9)]],
  });

  protected readonly errorMessages = {
    name:"El nombre es obligatorio",
    lastname:"El apellido es obligatorio",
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
        this.form.patchValue({
          document_type_id: response.body.data.length > 0 ? String(response.body.data[0].id) : ''
        });
        this.form.controls.document_type_id.disable();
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
        document_type_id: String(data.document_type_id),
        document_number: data.document_number,
        email: data.email,
        phone: data.phone,
      })
    }
  }

  protected readonly onClick = {
    guardar: async() => {
      if(this.form.invalid){
        this.form.markAllAsTouched();
        return;
      }

      const {id, name, lastname, document_type_id, document_number, email, phone} = this.form.getRawValue();

      if(id == ''){
        // registrar
        let params: PersonCreateRequest = { name, lastname, document_type_id, document_number, email, phone }
        
        const response = await this.service.create(params);
        if(response.status == 201){
          Swal.fire({
            icon:'success',
            html: `El personal <strong>${ params.name }</strong> se creó correctamente`,
          })
        }
      }else{
        // editar
        let params: PersonUpdateRequest = { id, name, lastname, document_type_id, document_number, email, phone}
        
        const response = await this.service.update(params);
        if(response.status == 200){
          Swal.fire({
            icon: 'success',
            html: `El personal <strong>${ params.name }</strong> se editó correctamente`,
          });
        }
      }

      this.onClick.cancelar();
    },
    cancelar: () => {
      this.router.navigate(['/private/person']);
    }
  }


  private readonly service = {
    getComboTipoDocumento: () => lastValueFrom(this.documentTypesService.comboDocumentTypes()),
    create: (params: PersonCreateRequest) => lastValueFrom(this.personService.create(params)),
    update: (params: PersonUpdateRequest) => lastValueFrom(this.personService.update(params)),
    getId: (id: number) => lastValueFrom(this.personService.getId(id)),
  }
}
