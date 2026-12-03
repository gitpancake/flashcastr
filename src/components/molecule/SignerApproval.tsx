"use client";

import { QRCodeSVG } from "qrcode.react";
import { KeyHint } from "~/components/atom/KeyHint";
import { useFrameHost } from "~/hooks/useFrameHost";

type SignerApprovalVariant = "setup" | "refresh";

const STYLES: Record<
  SignerApprovalVariant,
  {
    title: string;
    subtitle: string;
    qrWrapper: string;
    qrSize: number;
    actions: string;
    approveButton: string;
    cancelButton: string;
  }
> = {
  setup: {
    title: "text-green-400 text-xs font-bold mb-3",
    subtitle: "text-gray-400 text-[11px] mb-4",
    qrWrapper: "bg-white p-3 mb-4 hidden md:inline-block",
    qrSize: 180,
    actions: "space-y-2 mb-4",
    approveButton:
      "min-h-[44px] w-full p-2 border-2 border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-all duration-200 font-bold text-xs",
    cancelButton:
      "min-h-[44px] w-full p-2 border border-gray-600 text-gray-400 hover:border-gray-500 hover:text-white transition-all duration-200 text-xs",
  },
  refresh: {
    title: "text-cyan-400 text-xs font-bold mb-2",
    subtitle: "text-gray-400 text-[11px] mb-3",
    qrWrapper: "bg-white p-3 mb-3 hidden md:inline-block",
    qrSize: 160,
    actions: "space-y-2 mb-2",
    approveButton:
      "min-h-[44px] w-full p-2 border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-all duration-200 font-bold text-xs",
    cancelButton:
      "min-h-[44px] w-full p-2 border border-gray-600 text-gray-400 hover:border-gray-500 hover:text-white text-xs",
  },
};

interface SignerApprovalProps {
  variant: SignerApprovalVariant;
  title: string;
  approvalUrl: string | null;
  onCancel: () => void;
}

export const SignerApproval = ({ variant, title, approvalUrl, onCancel }: SignerApprovalProps) => {
  const styles = STYLES[variant];
  const frameHost = useFrameHost();

  return (
    <div className="text-center">
      <div className={styles.title}>{title}</div>
      {approvalUrl ? (
        <>
          <div className={`${styles.subtitle} hidden md:block`}>Scan QR with Farcaster app</div>
          <div className={styles.qrWrapper}>
            <QRCodeSVG value={approvalUrl} size={styles.qrSize} />
          </div>
        </>
      ) : (
        <div className={styles.subtitle}>Preparing your approval link...</div>
      )}
      <div className={styles.actions}>
        {approvalUrl && (
          <button onClick={() => frameHost.openUrl(approvalUrl)} className={styles.approveButton}>
            APPROVE IN FARCASTER
          </button>
        )}
        <button onClick={onCancel} className={styles.cancelButton}>
          <KeyHint keyName="ESC" />CANCEL
        </button>
      </div>
      <div data-live className="text-cyan-400 text-[11px] animate-pulse">{`>> WAITING FOR APPROVAL <<`}</div>
    </div>
  );
};
