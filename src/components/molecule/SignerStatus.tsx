"use client";

import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { SignerCheckStatus, SignerStatusResponse, usersApi } from "~/lib/api.flashcastr.app/users";

type SignerCheckResult = Omit<SignerStatusResponse, "status"> & { status: SignerCheckStatus | "REQUEST_FAILED" };

export const SignerStatus = ({ fid }: { fid: number }) => {
  const { mutate: checkSigner, isPending: loading, data, error, reset } = useMutation({
    mutationFn: () => usersApi.checkSignerStatus(fid),
    onSuccess: (response) => {
      if (response.ok) toast.success("Signer OK");
      else toast.error(`Signer BAD: ${response.status}`);
    },
    onError: (failure) => toast.error(failure.message || "Test failed"),
  });

  const result: SignerCheckResult | null = data
    ? data
    : error
      ? { ok: false, status: "REQUEST_FAILED", fid: null, message: error.message || "Test failed" }
      : null;

  const handleTest = () => {
    reset();
    checkSigner();
  };

  return (
    <div className="flex flex-col w-full gap-1 px-4">
      <p className="text-accent text-base">Test Neynar Signer</p>
      <div className="flex gap-2 items-center">
        <p className="text-white text-sm basis-10/12">
          Verify that your stored signer is still approved on Neynar.
        </p>
        <button
          onClick={handleTest}
          disabled={loading}
          className={`min-h-[44px] grow text-xs border px-2 py-1 ${
            loading
              ? "border-border text-border cursor-not-allowed"
              : "border-accent text-accent hover:text-white"
          }`}
        >
          {loading ? "TESTING..." : "TEST SIGNER"}
        </button>
      </div>
      {result && (
        <div className="mt-1 text-xs ">
          <div className={result.ok ? "text-foreground" : "text-danger"}>
            {`>> STATUS: ${result.ok ? "OK" : "BAD"}`}
          </div>
          <div className="text-muted">{`>> neynar: ${result.status.toLowerCase()}`}</div>
          {typeof result.fid === "number" && (
            <div className="text-muted">{`>> fid: ${result.fid}`}</div>
          )}
          {result.message && (
            <div className="text-muted break-words">{`>> ${result.message}`}</div>
          )}
        </div>
      )}
    </div>
  );
};
