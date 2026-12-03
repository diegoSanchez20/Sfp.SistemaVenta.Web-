import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientCreateEdit } from './client-create-edit';

describe('ClientCreateEdit', () => {
  let component: ClientCreateEdit;
  let fixture: ComponentFixture<ClientCreateEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientCreateEdit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientCreateEdit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
