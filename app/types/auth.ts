export interface User {
  id: number;
  email: string;
  name: string;
  is_superuser: boolean;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Session {
  access: string;
  user: User;
}
