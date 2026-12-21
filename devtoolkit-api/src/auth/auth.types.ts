export interface AuthenticatedUser {
  id: string;
  username?: string;
  email?: string;
  roles: string[];
  claims: Record<string, unknown>;
}
