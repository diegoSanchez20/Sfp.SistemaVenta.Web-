import { Component, inject, signal } from '@angular/core';
import { SectionContentCrud } from '../../../../shared/section-content-crud/section-content-crud';
import { GeneralInput } from '../../../../shared/general-input/general-input';
import { GeneralButton } from '../../../../shared/general-button/general-button';
import { FormBuilder, Validators } from '@angular/forms';
import { ClientService } from '../../../../services/client.service';
import { DocumentTypesService } from '../../../../services/document-types.service';
import { ListRequest } from '../../../../models/requests/list-request';
import { ClientListItemReponse } from '../../../../models/responses/client-list-response';
import { SelectOption } from '../../../../models/responses/select-option';
import { Pagination as PaginationComponent } from '../../../../shared/pagination/pagination';
import { Pagination } from '../../../../models/pagination';
import { lastValueFrom } from 'rxjs';
import { ClientUpdateStatusRequest } from '../../../../models/requests/client-update-status-request';
import Swal from 'sweetalert2';
import { BadgeStatus } from '../../../../shared/badge-status/badge-status';
import { SectionItemCrud } from '../../../../shared/section-item-crud/section-item-crud';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

@Component({
  selector: 'app-client',
  imports: [
    MatIconModule,
    SectionContentCrud,
    SectionItemCrud,
    GeneralInput,
    GeneralButton,
    PaginationComponent,
    BadgeStatus
  ],
  templateUrl: './client.html',
  styleUrl: './client.scss',
})
export class Client {
  
  private readonly fb = inject(FormBuilder);
  private readonly clientService = inject(ClientService);
  private readonly documentTypesService = inject(DocumentTypesService);
  private readonly router = inject(Router);

  private readonly pageSize = 15;
  private listaRequest: ListRequest = { per_page: this.pageSize, page: 1, search: '' };
  protected readonly clients = signal<ClientListItemReponse[]>([]);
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
    void this.loadDocumentTypesCombo();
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
        this.clients.set(response.body.data);
        this.pagination.update((p) => ({
          ...p,
          totalRows: response.body!.meta.total,
          pagesTotal: response.body!.meta.last_page,
          pagesActual: response.body!.meta.current_page,
        }));

        console.log('Clientes cargados:', response.body.data);
      }
    } finally {
      this.cargado.set(true);
    }
  }

  private async loadDocumentTypesCombo(): Promise<void> {
  
    const response = await this.service.getComboMenu();

    if (response.status === 200 && response.body) {
      this.documentTypesCombo.set(response.body.data);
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
    actualizarEstado: async(item: ClientListItemReponse) => {
              
      const {id, status, name} = item;

      let params: ClientUpdateStatusRequest = { id, status: !status }

      const response = await this.service.updateStatus(params);

      if(response.status == 200){
        Swal.fire({
          icon: 'success',
          html: `El cliente <strong>${ name }</strong> se ${ status ? 'deshabilitó' : 'habilitó' } correctamente`,
        });
        this.onClick.cancelarBusqueda();
        this.loadData();
      }
    },
    irAgregar:() => {
      this.router.navigate(['/private/client-create']);
    },
    irEditar:(id: number) => {
      this.router.navigate(['/private/client-edit', id]);
    }
  }

  private readonly service = {
    getComboMenu: () => lastValueFrom(this.documentTypesService.comboMenu()),
    getAll: () => lastValueFrom(this.clientService.getAll(this.listaRequest)),
    updateStatus: (params: ClientUpdateStatusRequest) => lastValueFrom(this.clientService.updateStatus(params))
  };
}
