import { Component, inject, signal } from '@angular/core';
import { SectionContentCrud } from '../../../../../shared/section-content-crud/section-content-crud';
import { SectionFormCrud } from '../../../../../shared/section-form-crud/section-form-crud';
import { MatTableModule } from '@angular/material/table';
import { GeneralInput } from '../../../../../shared/general-input/general-input';
import { GeneralSelect } from '../../../../../shared/general-select/general-select';
import { GeneralButton } from '../../../../../shared/general-button/general-button';
import { Pagination } from '../../../../../models/pagination';
import { Pagination as PaginationComponent } from '../../../../../shared/pagination/pagination';
import { BadgeStatus } from '../../../../../shared/badge-status/badge-status';
import { MatIconModule } from '@angular/material/icon';
import { SelectOption } from '../../../../../models/responses/select-option';
import { RoleService } from '../../../../../services/role.service';
import { UserService } from '../../../../../services/user.service';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, Validators } from '@angular/forms';
import { REGEX_SOLO_NUMEROS } from '../../../../../constants/main_constants';
import { UserListRequest } from '../../../../../models/requests/user-list-request';
import { UserListItemReponse } from '../../../../../models/responses/user-list-response';
import { MsgValidators } from '../../../../../utils/msgValidators';
import { lastValueFrom } from 'rxjs';
import { UserCreateRequest } from '../../../../../models/requests/user-create-request';
import { UserUpdateRequest } from '../../../../../models/requests/user-update-request';
import { UserUpdateStatusRequest } from '../../../../../models/requests/user-update-status-request';
import { PersonNotUser } from '../../../modals/person-not-user/person-not-user';
import { PersonWithoutUserListItemReponse } from '../../../../../models/responses/person-without-user-response';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-person',
  imports: [
    MatTableModule,
    SectionContentCrud,
    SectionFormCrud,
    GeneralInput,
    GeneralSelect,
    GeneralButton,
    PaginationComponent,
    BadgeStatus,
    MatIconModule
  ],
  templateUrl: './user-person.html',
  styleUrl: './user-person.scss',
})
export class UserPerson {

  private readonly fb = inject(FormBuilder);
  protected readonly rolesCombo = signal<SelectOption[]>([]);
  private readonly roleService = inject(RoleService);
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);

  protected readonly form = this.fb.nonNullable.group({
    id: [''],
    user: ['', [Validators.required, Validators.minLength(5) ,Validators.maxLength(20)]],
    full_name: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(8), Validators.minLength(8),Validators.pattern(REGEX_SOLO_NUMEROS)]],
    role_id: ['', Validators.required],
    person_id: ['', Validators.required],
  });

  private readonly pageSize = 15;
  private listaRequest: UserListRequest = { tipo: 'personal', per_page: this.pageSize, page: 1, search: '' };
  protected readonly displayedColumns = ['numero','personal', 'rol', 'estado', 'acciones'];
  protected readonly trackById = (_: number, item: UserListItemReponse) => item.id;
  protected readonly persons = signal<UserListItemReponse[]>([]);
  protected readonly cargado = signal(false);
  protected readonly formSearch = this.fb.nonNullable.group({
    name: [''],
  });
  protected readonly pagination = signal<Pagination>({
    totalRows: 0,
    pagesTotal: 0,
    pagesActual: 1,
    onChangePage: (pagesActual: number) => this.onClick.cambiarPagina(pagesActual),
  });

  private setDataSearch(): void {
    this.listaRequest = {
      tipo: 'personal',
      search: this.formSearch.getRawValue().name.trim(),
      page: this.pagination().pagesActual,
      per_page: this.pageSize,
    };
  }

  public errorMessages = {
    role_id:"Seleccione el rol.",
    person_id:"Seleccione el personal.",
  }

  get passwordErrorMsg():string{
    return MsgValidators.msgErrorPassword(this.form,'password');
  }

  get userErrorMsg():string{
    return MsgValidators.msgErrorUser(this.form,'user');
  }

  ngOnInit(): void {
    this.initData.setRoleCombo();
    this.initData.loadData();
  }

  protected readonly initData = {
    setRoleCombo: async () => {
      const response = await this.service.getComboRole();

      if(response.status === 200 && response.body){
        this.rolesCombo.set(response.body.data.filter(r => r.id !== 2));
      }
    },
    loadData: async () =>  {
      try {
        const response = await this.service.getAll();

        if (response.status === 200 && response.body) {
          this.persons.set(response.body.data);
          this.pagination.update((p) => ({
            ...p,
            totalRows: response.body!.meta.total,
            pagesTotal: response.body!.meta.last_page,
            pagesActual: response.body!.meta.current_page,
          }));
          console.log(this.persons())
        }
      } finally {
        this.cargado.set(true);
      }
    }
  }

  protected readonly onClick = {
    guardar: async() => {
      if(this.form.invalid){
        this.form.markAllAsTouched();
        return;
      }

      const {id, user, full_name, password, role_id, person_id} = this.form.getRawValue();

      if(id == ''){
        // registrar
        let params: UserCreateRequest = { 
          user, 
          password, 
          role_id: Number(role_id), 
          client_id: null, 
          person_id: Number(person_id)  
        }

        const response = await this.service.create(params);

        if(response.status == 201){
          Swal.fire({
            icon:'success',
            html: `El usuario <strong>${ user }</strong> se asignó correctamente al personal <strong>${ full_name }</strong>`,
          })
        }

      }else{
        // editar
        let params: UserUpdateRequest = {
          id,
          user,
          password,
          role_id:Number(role_id), 
          client_id: null, 
          person_id: Number(person_id)  
        }

        const response = await this.service.update(params);

        if(response.status == 200){
          Swal.fire({
            icon: 'success',
            html: `El usuario <strong>${ user }</strong> se editó correctamente al personal <strong>${ full_name }</strong>`,
          });
        }
      }

      this.onClick.cancelar();
      this.initData.loadData();
    },
    cancelar: () => {
      this.form.controls.id.removeValidators(Validators.required);
      this.form.controls.id.updateValueAndValidity();
      this.form.reset();
    },
    getUser: async (id: number) => {
      const response = await this.service.getUser(id);

      if (response.status === 200 && response.body) {
        const user = response.body.data;

        this.form.controls.id.addValidators(Validators.required);
        this.form.controls.id.updateValueAndValidity();

        this.form.patchValue({
          id: String(user.id),
          user: user.user,
          full_name: user.full_name,
          password: '',
          role_id: user.role_id.toString(),
          person_id: user.person_id.toString()
        });
      }
    },
    actualizarEstado: async(item: UserListItemReponse) => {
      const {id, status, user} = item;
      
      let params: UserUpdateStatusRequest = { id, status: !status }

      const response = await this.service.updateStatus(params);

      if(response.status == 200){
        Swal.fire({
          icon: 'success',
          html: `El usuario <strong>${ user }</strong> se ${ status ? 'deshabilitó' : 'habilitó' } correctamente`,
        });
        
        this.onClick.cancelar();
        this.initData.loadData();
      }
    },
    cambiarPagina: (pagesActual: number) => {
      this.pagination.update((p) => ({ ...p, pagesActual }));
      this.listaRequest.page = pagesActual;
      this.initData.loadData();
    },
    buscar: async () => {
      this.pagination.update((p) => ({ ...p, pagesActual: 1 }));
      this.setDataSearch();
      await this.initData.loadData();
    },
    cancelarBusqueda: async () => {
      this.formSearch.reset();
      await this.onClick.buscar();
    },
    goToDialogPersons: async () => {
      // Evita abrir un segundo modal encima (p. ej. el clic en el label también genera un clic en el input)
      if (this.dialog.openDialogs.length > 0) return;

      const ref = this.dialog.open(PersonNotUser, {
        data: {
          title:'Listar Peronal',
          subtitle:'Aquí encontrará todos los personales agregados'
        }
      });

      ref.afterClosed().subscribe((person: PersonWithoutUserListItemReponse) => {
        this.form.patchValue({
          person_id: person.id.toString(),
          full_name: person.name + ' ' + person.lastname
        })
      })
    }
  }

  private readonly service = {
    getAll: () => lastValueFrom(this.userService.getAll(this.listaRequest)),
    getComboRole: () => lastValueFrom(this.roleService.comboRole()),
    getUser: (id:number) => lastValueFrom(this.userService.getId(id)),
    create: (params: UserCreateRequest) => lastValueFrom(this.userService.create(params)),
    update: (params: UserUpdateRequest) => lastValueFrom(this.userService.update(params)),
    updateStatus: (params: UserUpdateStatusRequest) => lastValueFrom(this.userService.updateStatus(params))
  };
}
