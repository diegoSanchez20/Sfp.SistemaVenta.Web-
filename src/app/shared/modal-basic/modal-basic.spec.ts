import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalBasic } from './modal-basic';

describe('ModalBasic', () => {
  let component: ModalBasic;
  let fixture: ComponentFixture<ModalBasic>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalBasic]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalBasic);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
