import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonCreateEdit } from './person-create-edit';

describe('PersonCreateEdit', () => {
  let component: PersonCreateEdit;
  let fixture: ComponentFixture<PersonCreateEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PersonCreateEdit]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersonCreateEdit);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
