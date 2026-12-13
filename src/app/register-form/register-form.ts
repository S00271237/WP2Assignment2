import { Component } from '@angular/core';
import { UserService } from '../Service/user.service';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { signal } from '@angular/core';
import { Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { RegisterUserDto } from '../models/user';
import { MatSnackBar } from '@angular/material/snack-bar';
import { input } from '@angular/core';

@Component({
  selector: 'app-register-form',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressBarModule,
    MatIconModule,
    MatCardModule
  ],
  templateUrl: './register-form.html',
  styleUrl: './register-form.scss',
})
export class RegisterForm {
  private formbuilder = inject(FormBuilder);
  private router = inject(Router);
  private userService = inject(UserService);
  private snackBar = inject(MatSnackBar);
  saving = signal(false);
  saveError = signal<string | null>(null);
  readonly id = input<string>();

  hidePassword = signal(true);
  registering = signal(false);
  registerError = signal<string | null>(null);

registerForm = this.formbuilder.nonNullable.group({

    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(64)]],
  });

  onSubmit() {
      if(this.registerForm.invalid) {
        this.registerForm.markAllAsTouched();
        return;
      }
      
  
      const { name, email, password } = this.registerForm.getRawValue();
      const newUser: RegisterUserDto = { name, email, password };
  
      this.saving.set(true);
      this.saveError.set(null);
  
      const id = this.id();
  
      const request = this.userService.addUser(newUser)
  
      request.subscribe({
          next: (response) => {
          this.snackBar.open(`${newUser.name} registered, please log in`, 'Close', { duration: 10000 });
          this.snackBar.open(`${newUser.name} ${newUser.email} saved`, 'Close', { duration: 10000 });
          this.router.navigate(['/login']);
        },
  
      error: (err: Error) => {
        this.saveError.set(err.message);
        this.saving.set(false);
      },
      });
  }
}
