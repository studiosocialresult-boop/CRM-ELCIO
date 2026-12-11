"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/types";

/**
 * useActionState + aviso de sucesso. `onSuccess` roda uma vez por envio
 * bem-sucedido (para fechar diálogos ou limpar formulários).
 */
export function useActionToast(
  action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>,
  onSuccess?: () => void,
) {
  const [state, formAction, pending] = useActionState(action, null);
  const handled = useRef<ActionResult | null>(null);
  const successRef = useRef(onSuccess);
  useEffect(() => {
    successRef.current = onSuccess;
  });

  useEffect(() => {
    if (!state || handled.current === state) return;
    handled.current = state;
    if (state.ok) {
      if (state.message) toast.success(state.message);
      successRef.current?.();
    }
  }, [state]);

  return { state, formAction, pending, error: state && !state.ok ? state.error : null };
}
