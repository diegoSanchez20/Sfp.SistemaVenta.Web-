import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SectionContentCrud } from '../../../../shared/section-content-crud/section-content-crud';
import { GeneralButton } from '../../../../shared/general-button/general-button';

@Component({
  selector: 'app-product',
  imports: [
    SectionContentCrud,
    GeneralButton
  ],
  templateUrl: './product.html',
  styleUrl: './product.scss',
})
export class Product {

  private readonly router = inject(Router);

  protected readonly onClick = {
    irAgregar:() => {
      this.router.navigate(['/private/product-create']);
    },
  }
}
