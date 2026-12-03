import { useCallback, useReducer } from "react";
import { useCreateSigner } from "~/hooks/api.flashcastr.app/useCreateSigner";
import { usePollSigner, type PollFailureReason } from "~/hooks/api.flashcastr.app/usePollSigner";
import type { InitiateSignupResponse, User } from "~/lib/api.flashcastr.app/users";

export type SignerFlowState =
  | { phase: "idle" }
  | { phase: "initiating"; username: string }
  | { phase: "pending"; username: string; signerUuid: string; approvalUrl: string }
  | { phase: "failed"; reason: PollFailureReason; message: string };

export type SignerFlowAction =
  | { type: "start"; username: string }
  | { type: "created"; signerUuid: string; approvalUrl: string }
  | { type: "failed"; reason: PollFailureReason; message: string }
  | { type: "reset" };

export const signerFlowReducer = (state: SignerFlowState, action: SignerFlowAction): SignerFlowState => {
  switch (action.type) {
    case "start":
      return { phase: "initiating", username: action.username };
    case "created":
      if (state.phase !== "initiating") return state;
      return {
        phase: "pending",
        username: state.username,
        signerUuid: action.signerUuid,
        approvalUrl: action.approvalUrl,
      };
    case "failed":
      return { phase: "failed", reason: action.reason, message: action.message };
    case "reset":
      return { phase: "idle" };
  }
};

export const isAnonymousUsername = (username: string) => username.trim().toLowerCase() === "anonymous";

interface UseSignerFlowOptions {
  onComplete: (user: User) => void;
  missingApprovalUrlMessage: string;
  startFailureMessage: string;
  onSignerCreated?: (response: InitiateSignupResponse) => void;
  onMissingApprovalUrl?: () => void;
}

export const useSignerFlow = ({
  onComplete,
  missingApprovalUrlMessage,
  startFailureMessage,
  onSignerCreated,
  onMissingApprovalUrl,
}: UseSignerFlowOptions) => {
  const [state, dispatch] = useReducer(signerFlowReducer, { phase: "idle" });

  const { mutateAsync: createSigner } = useCreateSigner((response) => {
    onSignerCreated?.(response);
    if (!response.signer_approval_url) {
      dispatch({ type: "failed", reason: "error", message: missingApprovalUrlMessage });
      onMissingApprovalUrl?.();
      return;
    }
    dispatch({
      type: "created",
      signerUuid: response.signer_uuid,
      approvalUrl: response.signer_approval_url,
    });
  });

  usePollSigner({
    signerUuid: state.phase === "pending" ? state.signerUuid : null,
    username: state.phase === "pending" ? state.username : null,
    enabled: state.phase === "pending",
    onSuccess: onComplete,
    onError: ({ reason, message }) => dispatch({ type: "failed", reason, message }),
  });

  const start = useCallback(
    async (username: string) => {
      dispatch({ type: "start", username });
      try {
        await createSigner(username);
      } catch (e) {
        const message = e instanceof Error && e.message ? e.message : startFailureMessage;
        dispatch({ type: "failed", reason: "error", message });
      }
    },
    [createSigner, startFailureMessage],
  );

  const fail = useCallback((message: string) => dispatch({ type: "failed", reason: "error", message }), []);
  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  return { state, start, fail, reset };
};
