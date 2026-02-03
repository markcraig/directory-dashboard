export interface DirectoryEntry {
  _id: string;
  _rev?: string;
  objectClass?: string[];
  [key: string]: unknown;
}

export type Role = 'viewer' | 'admin';

export interface SessionUser {
  username: string;
  role: Role;
}

export interface DirectoryState {
  entries: DirectoryEntry[];
  filtered: DirectoryEntry[];
  selectedId?: string;
}

