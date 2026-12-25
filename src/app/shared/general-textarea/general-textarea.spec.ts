import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralTextarea } from './general-textarea';

describe('GeneralTextarea', () => {
  let component: GeneralTextarea;
  let fixture: ComponentFixture<GeneralTextarea>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GeneralTextarea]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GeneralTextarea);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
