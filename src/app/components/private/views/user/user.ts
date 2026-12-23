import { Component } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { UserClient } from './user-client/user-client';
import { UserPerson } from './user-person/user-person';

@Component({
  selector: 'app-user',
  imports: [MatTabsModule, UserClient, UserPerson],
  templateUrl: './user.html',
  styleUrl: './user.scss',
})
export class User {

}
