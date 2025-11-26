export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'PUBLISHER' | 'APPROVER' | 'STUDENT' | 'GUEST';
  department?: string;
  isActive: boolean;
  mfaEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}