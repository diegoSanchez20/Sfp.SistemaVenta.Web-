import { Component, inject, signal } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ClientService } from '../../../../services/client.service';
import { Router } from '@angular/router';
import { ListRequest } from '../../../../models/requests/list-request';
import { ClientWithoutUserListItemReponse } from '../../../../models/responses/client-without-user-response';
import { Pagination } from '../../../../models/pagination';
import { lastValueFrom } from 'rxjs';
import { SectionContentCrud } from '../../../../shared/section-content-crud/section-content-crud';
import { GeneralButton } from '../../../../shared/general-button/general-button';
import { GeneralInput } from '../../../../shared/general-input/general-input';
import { BadgeStatus } from '../../../../shared/badge-status/badge-status';
import { Pagination as PaginationComponent } from '../../../../shared/pagination/pagination';
import { ModalBasic } from '../../../../shared/modal-basic/modal-basic';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-client-not-user',
  imports: [
    MatTableModule,
    SectionContentCrud,
    GeneralButton,
    GeneralInput,
    BadgeStatus,
    PaginationComponent,
    ModalBasic,
  ],
  templateUrl: './client-not-user.html',
  styleUrl: './client-not-user.scss',
})
export class ClientNotUser {

  private readonly fb = inject(FormBuilder);
  private readonly clientService = inject(ClientService);
  private readonly router = inject(Router);

  private readonly pageSize = 15;
  private listaRequest: ListRequest = { per_page: this.pageSize, page: 1, search: '' };
  protected readonly clients = signal<ClientWithoutUserListItemReponse[]>([]);
  protected readonly cargado = signal(false);

  protected readonly displayedColumns = ['numero','cliente', 'documento', 'estado', 'acciones'];
  protected readonly trackById = (_: number, item: ClientWithoutUserListItemReponse) => item.id;

  protected readonly formSearch = this.fb.nonNullable.group({
    name: [''],
  });

  protected readonly pagination = signal<Pagination>({
    totalRows: 0,
    pagesTotal: 0,
    pagesActual: 1,
    onChangePage: (pagesActual: number) => this.onClick.cambiarPagina(pagesActual),
  });
  readonly dialogRef = inject(MatDialogRef<ClientNotUser>);
  protected readonly data = inject<{ title: string; subtitle: string }>(MAT_DIALOG_DATA);

  ngOnInit(): void{
    this.setDataSearch();
    void this.initData.loadData();
  }

  private setDataSearch(): void {
    this.listaRequest = {
      search: this.formSearch.getRawValue().name.trim(),
      page: this.pagination().pagesActual,
      per_page: this.pageSize,
    };
  }

  protected readonly initData = {
    loadData: async () =>  {
      try {
        const response = await this.service.getAllClientWithoutUser();

        if (response.status === 200 && response.body) {
          this.clients.set(response.body.data);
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
    },
  }
  
  protected readonly onClick = {
    cambiarPagina: (pagesActual: number) => {
      this.pagination.update((p) => ({ ...p, pagesActual }));
      this.listaRequest.page = pagesActual;
      void this.initData.loadData();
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
    seleccionarItem: (item: ClientWithoutUserListItemReponse) => {
      this.dialogRef.close(item);
    },
    close:() => {
      this.dialogRef.close();
    }
  }

  private readonly service = {
    getAllClientWithoutUser: () => lastValueFrom(this.clientService.getAllClientWithoutUser(this.listaRequest)),
  };
}
