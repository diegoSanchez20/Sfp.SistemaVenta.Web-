import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserClient } from './user-client';

describe('UserClient', () => {
  let component: UserClient;
  let fixture: ComponentFixture<UserClient>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserClient]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserClient);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
