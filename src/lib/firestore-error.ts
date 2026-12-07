export type FirestoreErrorKey =
  | "permissionDenied"
  | "unavailable"
  | "notFound"
  | "unauthenticated";

export class FirestoreAppError extends Error {
  readonly code: string;
  override readonly cause?: unknown;

  constructor(message: string, code = "unknown", cause?: unknown) {
    super(message);
    this.name = "FirestoreAppError";
    this.code = code;
    this.cause = cause;
  }
}

function extractErrorCode(error: unknown): string | undefined {
  if (error instanceof FirestoreAppError) return error.code;
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return undefined;
}

export function toFirestoreAppError(error: unknown): FirestoreAppError {
  if (error instanceof FirestoreAppError) return error;

  const code = extractErrorCode(error) ?? "unknown";
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Unknown Firestore error";

  return new FirestoreAppError(message, code, error);
}

export function getFirestoreErrorKey(error: unknown): FirestoreErrorKey | null {
  switch (extractErrorCode(error)) {
    case "permission-denied":
      return "permissionDenied";
    case "unavailable":
    case "deadline-exceeded":
      return "unavailable";
    case "not-found":
      return "notFound";
    case "unauthenticated":
      return "unauthenticated";
    default:
      return null;
  }
}
