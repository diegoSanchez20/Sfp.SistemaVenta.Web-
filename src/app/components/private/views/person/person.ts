import { Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SectionContentCrud } from '../../../../shared/section-content-crud/section-content-crud';
import { SectionItemCrud } from '../../../../shared/section-item-crud/section-item-crud';
import { GeneralInput } from '../../../../shared/general-input/general-input';
import { GeneralButton } from '../../../../shared/general-button/general-button';
import { Pagination as PaginationComponent } from '../../../../shared/pagination/pagination';
import { BadgeStatus } from '../../../../shared/badge-status/badge-status';
import { FormBuilder } from '@angular/forms';
import { PersonService } from '../../../../services/person.service';
import { DocumentTypesService } from '../../../../services/document-types.service';
import { Router } from '@angular/router';
import { ListRequest } from '../../../../models/requests/list-request';
import { PersonListItemReponse } from '../../../../models/responses/person-list-response';
import { SelectOption } from '../../../../models/responses/select-option';
import { Pagination } from '../../../../models/pagination';
import { lastValueFrom } from 'rxjs';
import { PersonUpdateStatusRequest } from '../../../../models/requests/person-update-status-request';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-person',
  imports: [
    MatIconModule,
    SectionContentCrud,
    GeneralInput,
    GeneralButton,
    PaginationComponent,
    BadgeStatus,
    SectionItemCrud
],
  templateUrl: './person.html',
  styleUrl: './person.scss',
})
export class Person {

  private readonly fb = inject(FormBuilder);
  private readonly personService = inject(PersonService);
  private readonly documentTypesService = inject(DocumentTypesService);
  private readonly router = inject(Router);

  private readonly pageSize = 15;
  private listaRequest: ListRequest = { per_page: this.pageSize, page: 1, search: '' };
  protected readonly persons = signal<PersonListItemReponse[]>([]);
  protected readonly documentTypesCombo = signal<SelectOption[]>([]);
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

  ngOnInit(): void{
    this.setDataSearch();
    void this.loadData();
  }

  private setDataSearch(): void {
    this.listaRequest = {
      search: this.formSearch.getRawValue().name.trim(),
      page: this.pagination().pagesActual,
      per_page: this.pageSize,
    };
  }

  private async loadData(): Promise<void> {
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

      }
    } finally {
      this.cargado.set(true);
    }
  }

  protected readonly onClick = {
    cambiarPagina: (pagesActual: number) => {
      this.pagination.update((p) => ({ ...p, pagesActual }));
      this.listaRequest.page = pagesActual;
      void this.loadData();
    },
    buscar: async () => {
      this.pagination.update((p) => ({ ...p, pagesActual: 1 }));
      this.setDataSearch();
      await this.loadData();
    },
    cancelarBusqueda: async () => {
      this.formSearch.reset();
      await this.onClick.buscar();
    },
    actualizarEstado: async(item: PersonListItemReponse) => {
              
      const {id, status, name} = item;

      let params: PersonUpdateStatusRequest = { id, status: !status }

      const response = await this.service.updateStatus(params);

      if(response.status == 200){
        Swal.fire({
          icon: 'success',
          html: `El personal <strong>${ name }</strong> se ${ status ? 'deshabilitó' : 'habilitó' } correctamente`,
        });
        this.onClick.cancelarBusqueda();
        this.loadData();
      }
    },
    irAgregar:() => {
      this.router.navigate(['/private/person-create']);
    },
    irEditar:(id: number) => {
      this.router.navigate(['/private/person-edit', id]);
    }
  }

  private readonly service = {
    getAll: () => lastValueFrom(this.personService.getAll(this.listaRequest)),
    updateStatus: (params: PersonUpdateStatusRequest) => lastValueFrom(this.personService.updateStatus(params))
  };
}
