import { Routes } from '@angular/router';
import { hasUserGuard } from './guards/has-user.guard';

export const PRIVATE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/private/layout/layout').then((m) => m.Layout),
    canActivate: [hasUserGuard],
    canActivateChild: [hasUserGuard],
    children: [
      {
        path: 'menu',
        loadComponent: () => import('./components/private/views/menu/menu').then((m) => m.Menu),
        title: 'Menú',
      },
      {
        path: 'role',
        loadComponent: () => import('./components/private/views/role/role').then((m) => m.Role),
        title: 'Roles',
      },
      {
        path: 'permission',
        loadComponent: () => import('./components/private/views/permission/permission').then((m) => m.Permission),
        title: 'Permisos',
      },
      {
        path: 'role-permission/:id',
        loadComponent: () => import('./components/private/views/role/role-permission/role-permission').then((m) => m.RolePermission),
        title: 'RolePermission',
      },
      {
        path: 'client',
        loadComponent: () => import('./components/private/views/client/client').then((m) => m.Client),
        title: 'Clientes',
      },
      {
        path: 'client-create',
        loadComponent: () => import('./components/private/views/client/client-create-edit/client-create-edit').then((m) => m.ClientCreateEdit),
        title: 'Crear Cliente',
      },
      {
        path: 'client-edit/:id',
        loadComponent: () => import('./components/private/views/client/client-create-edit/client-create-edit').then((m) => m.ClientCreateEdit),
        title: 'Editar Cliente',
      },
      {
        path: 'person',
        loadComponent: () => import('./components/private/views/person/person').then((m) => m.Person),
        title: 'Personas',
      },
      {
        path: 'person-create',
        loadComponent: () => import('./components/private/views/person/person-create-edit/person-create-edit').then((m) => m.PersonCreateEdit),
        title: 'Crear Persona',
      },
      {
        path: 'person-edit/:id',
        loadComponent: () => import('./components/private/views/person/person-create-edit/person-create-edit').then((m) => m.PersonCreateEdit),
        title: 'Editar Persona',
      },
      {
        path: 'user',
        loadComponent: () => import('./components/private/views/user/user').then((m) => m.User),
        title: 'Usuarios',
      },
      {
        path: 'product',
        loadComponent: () => import('./components/private/views/product/product').then((m) => m.Product),
        title: 'Productos',
      },
      {
        path: 'product-create',
        loadComponent: () => import('./components/private/views/product/product-create-edit/product-create-edit').then((m) => m.ProductCreateEdit),
        title: 'Crear Producto',
      },
      {
        path: 'product-edit/:id',
        loadComponent: () => import('./components/private/views/product/product-create-edit/product-create-edit').then((m) => m.ProductCreateEdit),
        title: 'Editar Producto',
      },
      {
        path: 'unit',
        loadComponent: () => import('./components/private/views/unit/unit').then((m) => m.Unit),
        title: 'Unidad',
      },
      { path: '', pathMatch: 'full', redirectTo: 'client' },
    ],
  },
];