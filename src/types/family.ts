export type FamilyRole = "editor" | "viewer" | null;

export interface Family {
  id: string;
  name: string;
  description?: string;
  editorEmails: string[];
  viewerEmails: string[];
  memberEmails: string[];
  createdBy?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  deathDate?: string;
  gender?: "male" | "female" | "other";
  photoURL?: string;
  bio?: string;
  marriageIds: string[];
  position?: { x: number; y: number };
  generation?: number;
  birthOrder?: number;
  spouseLabel?: string;
  isPlaceholder?: boolean;
  createdBy?: string;
  createdAt?: number;
  updatedAt?: number;
}

export type MarriageStatus = "married" | "divorced" | "widowed" | "unknown";

export interface Marriage {
  id: string;
  spouseIds: string[]; // usually 2; can be 1 for "unknown spouse" placeholder
  order: number; // 1 = first marriage, 2 = second, etc.
  orderLabel?: string; // e.g. "Bà Cả (Chính thất)", "Bà Hai", "Chồng trước"...
  status: MarriageStatus;
  date?: string;
  childrenIds: string[];
  isPlaceholder?: boolean; // true for auto-created "unknown spouse" unions
  direction?: "left" | "right";
}