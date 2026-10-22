import { FirestoreDataConverter, QueryDocumentSnapshot } from "firebase/firestore";
import { Family, Marriage, Person } from "../types/family";

function removeUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  for (const key in obj) {
    if (obj[key] !== undefined) {
      result[key] = obj[key];
    }
  }
  return result;
}

export const personConverter: FirestoreDataConverter<Person> = {
  toFirestore(person: Person) {
    return removeUndefined({
      firstName: person.firstName,
      lastName: person.lastName,
      birthDate: person.birthDate,
      deathDate: person.deathDate,
      gender: person.gender,
      photoURL: person.photoURL,
      bio: person.bio,
      marriageIds: person.marriageIds,
      position: person.position,
      generation: person.generation,
      birthOrder: person.birthOrder,
      spouseLabel: person.spouseLabel,
      createdBy: person.createdBy,
      createdAt: person.createdAt,
      updatedAt: person.updatedAt,
    });
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): Person {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      firstName: data.firstName,
      lastName: data.lastName,
      birthDate: data.birthDate,
      deathDate: data.deathDate,
      gender: data.gender,
      photoURL: data.photoURL,
      bio: data.bio,
      marriageIds: data.marriageIds ?? [],
      position: data.position,
      generation: data.generation,
      birthOrder: data.birthOrder,
      spouseLabel: data.spouseLabel,
      createdBy: data.createdBy,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  },
};

export const marriageConverter: FirestoreDataConverter<Marriage> = {
  toFirestore(marriage: Marriage) {
    return removeUndefined({
      spouseIds: marriage.spouseIds,
      order: marriage.order,
      orderLabel: marriage.orderLabel,
      status: marriage.status,
      date: marriage.date,
      childrenIds: marriage.childrenIds,
      isPlaceholder: marriage.isPlaceholder,
      direction: marriage.direction,
    });
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): Marriage {
    const data = snapshot.data();
    return {
      id: snapshot.id,
      spouseIds: data.spouseIds ?? [],
      order: data.order ?? 1,
      orderLabel: data.orderLabel,
      status: data.status ?? "unknown",
      date: data.date,
      childrenIds: data.childrenIds ?? [],
      isPlaceholder: data.isPlaceholder ?? false,
      direction: data.direction,
    };
  },
};

export const familyConverter: FirestoreDataConverter<Family> = {
  toFirestore(family: Family) {
    const editorEmails = (family.editorEmails ?? []).map((e) => e.toLowerCase().trim());
    const viewerEmails = (family.viewerEmails ?? []).map((e) => e.toLowerCase().trim());
    const memberEmails = Array.from(new Set([...editorEmails, ...viewerEmails]));

    return removeUndefined({
      name: family.name,
      description: family.description,
      editorEmails,
      viewerEmails,
      memberEmails,
      createdBy: family.createdBy,
      createdAt: family.createdAt,
      updatedAt: family.updatedAt,
    });
  },
  fromFirestore(snapshot: QueryDocumentSnapshot): Family {
    const data = snapshot.data();
    const editorEmails = (data.editorEmails ?? []).map((e: string) => e.toLowerCase().trim());
    const viewerEmails = (data.viewerEmails ?? []).map((e: string) => e.toLowerCase().trim());
    const memberEmails = Array.from(
      new Set([
        ...(data.memberEmails ?? []).map((e: string) => e.toLowerCase().trim()),
        ...editorEmails,
        ...viewerEmails,
      ])
    );

    return {
      id: snapshot.id,
      name: data.name || (snapshot.id === "phan-family" ? "Gia phả họ Phan" : "Cây Gia Phả"),
      description: data.description || "",
      editorEmails,
      viewerEmails,
      memberEmails,
      createdBy: data.createdBy,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  },
};