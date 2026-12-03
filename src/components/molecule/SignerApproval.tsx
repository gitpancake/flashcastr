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
    title: "text-foreground text-xs font-bold mb-3",
    subtitle: "text-muted text-2xs mb-4",
    qrWrapper: "bg-white p-3 mb-4 hidden md:inline-block",
    qrSize: 180,
    actions: "space-y-2 mb-4",
    approveButton:
      "min-h-[44px] w-full p-2 border-2 border-foreground text-foreground hover:bg-foreground hover:text-background transition-all duration-base font-bold text-xs",
    cancelButton:
      "min-h-[44px] w-full p-2 border border-border text-muted hover:border-border-strong hover:text-white transition-all duration-base text-xs",
  },
  refresh: {
    title: "text-accent text-xs font-bold mb-2",
    subtitle: "text-muted text-2xs mb-3",
    qrWrapper: "bg-white p-3 mb-3 hidden md:inline-block",
    qrSize: 160,
    actions: "space-y-2 mb-2",
    approveButton:
      "min-h-[44px] w-full p-2 border-2 border-accent text-accent hover:bg-accent hover:text-background transition-all duration-base font-bold text-xs",
    cancelButton:
      "min-h-[44px] w-full p-2 border border-border text-muted hover:border-border-strong hover:text-white text-xs",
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
      <div data-live className="text-accent text-2xs animate-pulse">{`>> WAITING FOR APPROVAL <<`}</div>
    </div>
  );
};
