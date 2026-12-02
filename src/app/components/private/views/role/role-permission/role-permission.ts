import { Component, computed, inject, signal } from '@angular/core';
import { SectionContentCrud } from '../../../../../shared/section-content-crud/section-content-crud';
import { RoleService } from '../../../../../services/role.service';
import { PermissionService } from '../../../../../services/permission.service';
import { lastValueFrom } from 'rxjs';
import { RolePermissionAsignarListarRequest } from '../../../../../models/requests/role-permission-assign-list-request';
import { RolePermissionAssignRequest } from '../../../../../models/requests/role-permission-assign-request';
import { ActivatedRoute } from '@angular/router';
import { GeneralInput } from '../../../../../shared/general-input/general-input';
import { GeneralButton } from '../../../../../shared/general-button/general-button';
import { FormBuilder } from '@angular/forms';
import { RolePermissionAssignListItemReponse } from '../../../../../models/responses/role-permission-assign-list-response';
import { SectionItemCrud } from '../../../../../shared/section-item-crud/section-item-crud';
import { GeneralSwitch } from '../../../../../shared/general-switch/general-switch';
import { AppGeneralFailledButton } from '../../../../../shared/app-general-failled-button/app-general-failled-button';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-role-permission',
  imports: [
    SectionContentCrud,
    GeneralInput,
    GeneralButton,
    GeneralSwitch,
    SectionItemCrud,
    AppGeneralFailledButton
  ],
  templateUrl: './role-permission.html',
  styleUrl: './role-permission.scss',
})
export class RolePermission {

  private readonly fb = inject(FormBuilder);
  private readonly roleService = inject(RoleService);
  private readonly permissionService = inject(PermissionService);
  private readonly route = inject(ActivatedRoute);
  protected readonly cargado = signal(false);
  protected readonly permissions = signal<RolePermissionAssignListItemReponse[]>([]);
  protected readonly rol_id = signal(0);
  protected readonly rol_name = signal('');
  protected readonly textoBusqueda = signal('');
  protected readonly formSearch = this.fb.nonNullable.group({
    name: [''],
  });


  ngOnInit(): void {
    this.rol_id.set(Number(this.route.snapshot.paramMap.get('id')));
    this.onInit.getRol();
    this.onInit.loadData();
  }

  // Un permiso por grupo (el que tiene menú) para pintar una tarjeta por grupo, sin repetirla.
  // Solo aparecen los grupos que tienen algún permiso que coincide con la búsqueda
  protected readonly encabezados = computed(() => {
    const gruposConCoincidencia = new Set(this.permissionsFiltrados().map((item) => item.grupo));
    const porGrupo = new Map<number, RolePermissionAssignListItemReponse>();

    for (const item of this.permissions()) {
      if (item.menu_id != null && gruposConCoincidencia.has(item.grupo) && !porGrupo.has(item.grupo)) {
        porGrupo.set(item.grupo, item);
      }
    }
    return [...porGrupo.values()];
  });

  // Permisos visibles de un grupo (los que coinciden con la búsqueda)
  protected opcionesDelGrupo(grupo: number): RolePermissionAssignListItemReponse[] {
    return this.permissionsFiltrados().filter((item) => item.grupo === grupo);
  }

  // Todos los permisos de un grupo, estén o no visibles por la búsqueda
  private permisosDelGrupo(grupo: number): RolePermissionAssignListItemReponse[] {
    return this.permissions().filter((item) => item.grupo === grupo);
  }

  // true si todos los permisos del grupo están asignados
  protected todosSeleccionados(grupo: number): boolean {
    const opciones = this.permisosDelGrupo(grupo);

    return opciones.length > 0 && opciones.every((item) => item.assigned);
  }

  // Texto "seleccionados/total" de un grupo, ej. "3/5" (cuenta todo el grupo, no solo lo filtrado)
  protected totalOpcionesSeleccionadas(grupo: number): string {
    const opciones = this.permisosDelGrupo(grupo);
    const seleccionados = opciones.filter((item) => item.assigned).length;

    return `${seleccionados}/${opciones.length}`;
  }

  // Pasa a minúsculas y quita las tildes: "Menú" y "menu" coinciden
  private normalizar(valor: string): string {
    return valor
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }

  // Permisos que coinciden con la búsqueda, por nombre o código
  protected readonly permissionsFiltrados = computed(() => {
    const texto = this.normalizar(this.textoBusqueda());

    if (!texto) {
      return this.permissions();
    }

    return this.permissions().filter((item) =>
      this.normalizar(`${item.name} ${item.slug}`).includes(texto)
    );
  });

  onInit = {
    getRol:async() => {
      let response = await this.service.getRole(this.rol_id());
      if(response.status == 200){
        console.log(response.body)
        this.rol_name.set(response.body?.data.name ?? '');
      }
    },
    loadData:async() => {
      try {

        let params: RolePermissionAsignarListarRequest = {
          role_id: this.rol_id(),
          // La búsqueda se hace sobre la lista ya cargada (permissionsFiltrados), no en la API
          search: ''
        }
        const response = await this.service.getAllPermissionActive(params);

        if (response.status === 200 && response.body) {
          this.permissions.set(response.body.data);
        }
      } finally {
        this.cargado.set(true);
      }
    }
  }

  onClick = {
    buscar: () => {
      this.textoBusqueda.set(this.formSearch.getRawValue().name);
    },
    cancelarBusqueda: () => {
      this.formSearch.reset();
      this.textoBusqueda.set('');
    },
    // Si todo el grupo está marcado lo quita todo; en cualquier otro caso lo marca todo
    marcarQuitarTodos: (grupo: number) => {
      const asignar = !this.todosSeleccionados(grupo);

      this.permissions.update((lista) =>
        lista.map((item) => (item.grupo === grupo ? { ...item, assigned: asignar } : item))
      );
    },
    // Actualiza el estado local al mover un switch (así el contador del grupo se recalcula)
    cambiarAsignacion: (id: number, assigned: boolean) => {
      this.permissions.update((lista) =>
        lista.map((item) => (item.id === id ? { ...item, assigned } : item))
      );
    },
    guardar:async() => {

      const params: RolePermissionAssignRequest = {
        permissions: this.permissions()
          .filter((item) => item.assigned)
          .map((item) => ({
            permission_id: item.id,
            status: item.assigned
          }))
      }

      if(params.permissions.length == 0){
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se han seleccionado permisos para asignar.' });
        return;
      }

      const response = await this.service.assignRolePermission(params, this.rol_id());

      if(response.status == 200){
        Swal.fire({
          icon:'success',
          html: `Se asignaron los permisos correctamente al rol <strong>${ this.rol_name() }</strong>`,
        })
      }

    }
  }

  private service = {
    getRole: (id:number) => lastValueFrom(this.roleService.getId(id)),
    getAllPermissionActive: (params: RolePermissionAsignarListarRequest) => lastValueFrom(this.permissionService.getAllPermissionActive(params)),
    assignRolePermission: (params: RolePermissionAssignRequest, role_id: number) => lastValueFrom(this.roleService.assignRolePermission(params, role_id)),
  }
}
