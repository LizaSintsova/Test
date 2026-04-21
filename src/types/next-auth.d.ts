import { DefaultSession, DefaultUser } from 'next-auth';
import { Role } from '@prisma/client';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      username: string;
      role: Role;
      avatar?: string | null;
    } & DefaultSession['user'];
  }

  interface User extends DefaultUser {
    username: string;
    role: Role;
    avatar?: string | null;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    username: string;
    role: Role;
    avatar?: string | null;
  }
}