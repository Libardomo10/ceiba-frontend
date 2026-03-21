import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private api = `${environment.API_URL}/user`;

  private userSubject = new BehaviorSubject<any>(null);
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) { }

  loadUser() {
    return this.http.get<any>(this.api).pipe(
      tap(user => this.userSubject.next(user))
    );
  }

  getCurrentUser() {
    return this.userSubject.value;
  }

  updateBalance(newBalance: number) {
    return this.http.patch(this.api, { balance: newBalance }).pipe(
      tap(() => {
        const current = this.userSubject.value;
        this.userSubject.next({
          ...current,
          balance: newBalance
        });
      })
    );
  }
}
