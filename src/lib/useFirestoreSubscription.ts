"use client";

import { useEffect, useRef, useState } from "react";
import { FirestoreAppError, toFirestoreAppError } from "./firestore-error";

export function useFirestoreSubscription<T>(
  key: string | null,
  initialData: T,
  subscribe: (
    onNext: (data: T) => void,
    onError: (err: unknown) => void
  ) => () => void
): { data: T; loading: boolean; error: FirestoreAppError | null } {
  const latestSubscribeRef = useRef(subscribe);
  const latestInitialDataRef = useRef(initialData);

  useEffect(() => {
    latestSubscribeRef.current = subscribe;
    latestInitialDataRef.current = initialData;
  });

  const [state, setState] = useState<{
    key: string | null;
    data: T;
    error: FirestoreAppError | null;
  }>({
    key: null,
    data: initialData,
    error: null,
  });

  useEffect(() => {
    if (key === null) return;
    let active = true;

    const unsubscribe = latestSubscribeRef.current(
      (data) => {
        if (!active) return;
        setState({ key, data, error: null });
      },
      (err) => {
        if (!active) return;
        setState({
          key,
          data: latestInitialDataRef.current,
          error: toFirestoreAppError(err),
        });
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [key]);

  if (key === null) {
    return { data: initialData, loading: false, error: null };
  }

  if (state.key !== key) {
    return { data: initialData, loading: true, error: null };
  }

  return {
    data: state.data,
    loading: false,
    error: state.error,
  };
}
