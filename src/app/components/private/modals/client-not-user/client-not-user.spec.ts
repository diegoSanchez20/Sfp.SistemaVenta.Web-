import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientNotUser } from './client-not-user';

describe('ClientNotUser', () => {
  let component: ClientNotUser;
  let fixture: ComponentFixture<ClientNotUser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientNotUser]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientNotUser);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
