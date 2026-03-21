import { Component, OnInit } from '@angular/core';
import { User } from '../../../core/models/user.model';
import { Observable } from 'rxjs';
import { UserService } from '../../../core/services/user/user.service';
import { ToolbarModule } from 'primeng/toolbar';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-card',
  imports: [
    CommonModule,
    ToolbarModule,
    ButtonModule,
    CurrencyPipe
  ],
  templateUrl: './card.html',
  styleUrl: './card.css',
})
export class Card implements OnInit {

  user$: Observable<User>;

  constructor(private userService: UserService) {
    this.user$ = this.userService.user$;
    if (!this.user$) return;
  }

  ngOnInit(): void {
    this.userService.loadUser().subscribe();
  }

}
