import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductCreateEdit } from './product-create-edit';

describe('ProductCreateEdit', () => {
  let component: ProductCreateEdit;
  let fixture: ComponentFixture<ProductCreateEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCreateEdit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductCreateEdit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
