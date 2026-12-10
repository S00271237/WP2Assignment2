export type UserRole = 'user' | 'admin';

// what the API returns for a user
export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface RegisterUserDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserDto {
  email: string;
  password: string;
}
