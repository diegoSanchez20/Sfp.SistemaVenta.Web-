import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SectionContentCrud } from '../../../../shared/section-content-crud/section-content-crud';
import { GeneralButton } from '../../../../shared/general-button/general-button';
import { lastValueFrom } from 'rxjs';
import { FormBuilder } from '@angular/forms';
import { ProductService } from '../../../../services/product.service';
import { ListRequest } from '../../../../models/requests/list-request';
import { ProductListItemReponse, VariantsListItemReponse } from '../../../../models/responses/product-list-response';
import { Pagination as PaginationComponent } from '../../../../shared/pagination/pagination';
import { Pagination } from '../../../../models/pagination';
import { GeneralInput } from '../../../../shared/general-input/general-input';
import { BadgeStatus } from '../../../../shared/badge-status/badge-status';
import { MatTableModule } from '@angular/material/table';
import { SelectGroup } from '../../../../models/responses/select-group';
import { SelectOption } from '../../../../models/responses/select-option';
import { BrandService } from '../../../../services/brand.service';
import { LineService } from '../../../../services/line.service';
import { FamilieService } from '../../../../services/familie.service';
import { SubfamilieService } from '../../../../services/subfamilie.service';
import { GeneralSelect } from '../../../../shared/general-select/general-select';
import { ProductListRequest } from '../../../../models/requests/product-list-request';

@Component({
  selector: 'app-product',
  imports: [
    SectionContentCrud,
    GeneralInput,
    GeneralButton,
    GeneralSelect,
    BadgeStatus,
    MatTableModule,
    DecimalPipe
  ],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class Product {

  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);

  private readonly brandService = inject(BrandService);
  private readonly subfamilieService = inject(SubfamilieService);

  protected readonly brandsCombo = signal<SelectOption[]>([]);
  protected readonly subfamiliesCombo = signal<SelectGroup[]>([]);
  protected readonly estadosCombo = signal<SelectOption[]>([
    { id: '', name: 'Todos' },
    { id: '1', name: 'Habilitado' },
    { id: '0', name: 'Deshabilitado' },
  ]);

  private readonly pageSize = 15;
  private listaRequest: ProductListRequest = { 
    per_page: this.pageSize, 
    page: 1, 
    search: '',
    brand_id: null, 
    status: null, 
    subfamilie_id: null, 
  };
  protected readonly products = signal<ProductListItemReponse[]>([]);
  protected readonly displayedColumns = ['producto','variantes', 'precio_venta', 'publicado' ,'estado', 'acciones'];
  protected readonly trackById = (_: number, item: ProductListItemReponse) => item.id;
  protected readonly cargado = signal(false);
  // Producto que tiene sus variantes desplegadas (solo uno a la vez)
  protected readonly expandedId = signal<number | null>(null);

  protected readonly formSearch = this.fb.nonNullable.group({
    name: [''],
    subfamilie_id: [''],
    brand_id: [''],
    status: [''],
  });

  protected readonly pagination = signal<Pagination>({
    totalRows: 0,
    pagesTotal: 0,
    pagesActual: 1,
    onChangePage: (pagesActual: number) => this.onClick.cambiarPagina(pagesActual),
  });

  async ngOnInit(): Promise<void>{
    this.setDataSearch();
    await Promise.all([
      void this.initData.loadData(),
      void this.initData.setBrandsCombo(),
      void this.initData.setSubfamiliesCombo(),
    ]);
  }

  private setDataSearch(): void {
    const filtros = this.formSearch.getRawValue();

    // "Todos" vale '' en el formulario y se envía como null
    this.listaRequest = {
      search: filtros.name.trim(),
      brand_id: Number(filtros.brand_id) || null,
      subfamilie_id: Number(filtros.subfamilie_id) || null,
      status: filtros.status === '' ? null : filtros.status === '1',
      page: this.pagination().pagesActual,
      per_page: this.pageSize,
    };
  }

  // Menor precio entre las variantes; "desde" indica que no todas cuestan lo mismo
  protected precioVenta(item: ProductListItemReponse): { monto: number; desde: boolean } | null {
    if (item.variants.length === 0) return null;

    const precios = item.variants.map((v) => Number(v.price));
    const monto = Math.min(...precios);
    return { monto, desde: monto < Math.max(...precios) };
  }

  protected nombreVariante(variant: VariantsListItemReponse): string {
    return [variant.color, variant.size].filter(Boolean).join(', ') || 'Única';
  }

  protected readonly initData = {
    loadData: async () =>  {
      try {
        const response = await this.service.getAll();

        if (response.status === 200 && response.body) {
          this.products.set(response.body.data);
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
    setBrandsCombo: async () => {
      const response = await this.service.getComboBrand();

      if(response.status === 200 && response.body){
        this.brandsCombo.set([{ id: '', name: 'Todos' }, ...response.body.data]);
      }
    },
    setSubfamiliesCombo: async () => {
      const response = await this.service.getComboSubfamilie();

      if(response.status === 200 && response.body){
        this.subfamiliesCombo.set(response.body.data);
      }
    },
   
  }

  protected readonly onClick = {
    irAgregar:() => {
      this.router.navigate(['/private/product-create']);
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
    cambiarPagina: (pagesActual: number) => {
      this.pagination.update((p) => ({ ...p, pagesActual }));
      this.listaRequest.page = pagesActual;
      this.initData.loadData();
    },
    desplegarVariantes: (id: number) => {
      this.expandedId.update((actual) => (actual === id ? null : id));
    },
    actualizarEstado: (item: ProductListItemReponse) => {

    },
    irEditar: (id: number) => {
      this.router.navigate(['/private/product-edit', id]);
    },
    irImagenes: (id: number) => {
      this.router.navigate(['/private/product-edit', id]);
    }
  }

  private readonly service = {
    getAll: () => lastValueFrom(this.productService.getAll(this.listaRequest)),
    getComboBrand: () => lastValueFrom(this.brandService.comboBrands()),
    getComboSubfamilie: () => lastValueFrom(this.subfamilieService.comboSubfamiliesGrouped()),
   
    // updateStatus: (params: ClientUpdateStatusRequest) => lastValueFrom(this.productService.updateStatus(params))
  };
}
