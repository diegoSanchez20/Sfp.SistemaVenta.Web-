import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonNotUser } from './person-not-user';

describe('PersonNotUser', () => {
  let component: PersonNotUser;
  let fixture: ComponentFixture<PersonNotUser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PersonNotUser]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersonNotUser);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
