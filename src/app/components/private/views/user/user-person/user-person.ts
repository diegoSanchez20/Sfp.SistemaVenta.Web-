import { Component } from '@angular/core';
import { SectionContentCrud } from '../../../../../shared/section-content-crud/section-content-crud';
import { SectionFormCrud } from '../../../../../shared/section-form-crud/section-form-crud';

@Component({
  selector: 'app-user-person',
  imports: [
    SectionContentCrud,
    SectionFormCrud
  ],
  templateUrl: './user-person.html',
  styleUrl: './user-person.scss',
})
export class UserPerson {

}
