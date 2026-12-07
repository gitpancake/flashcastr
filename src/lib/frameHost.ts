import sdk, { SignIn as SignInCore } from "@farcaster/miniapp-sdk";

export interface CastDraft {
  text: string;
  embeds?: string[];
}

export interface SignInProof {
  message: string;
  signature: string;
}

export type HapticKind = "selection" | "success" | "warning" | "error";

export interface FrameHost {
  openUrl(url: string): Promise<void>;
  viewCast(hash: string, authorUsername?: string | null): Promise<void>;
  haptic(kind: HapticKind): Promise<void>;
  composeCast(draft: CastDraft): Promise<boolean>;
  signIn(nonce: string): Promise<SignInProof>;
  ready(): void;
}

export class SignInRejectedError extends Error {}

const COMPOSE_URL = "https://warpcast.com/~/compose";
const CAST_URL = "https://warpcast.com/~/conversations";

const HAPTIC_CAPABILITY = {
  selection: "haptics.selectionChanged",
  success: "haptics.notificationOccurred",
  warning: "haptics.notificationOccurred",
  error: "haptics.notificationOccurred",
} as const;

async function fireHaptic(kind: HapticKind) {
  const capabilities = await sdk.getCapabilities();
  if (!capabilities.includes(HAPTIC_CAPABILITY[kind])) return;
  if (kind === "selection") await sdk.haptics.selectionChanged();
  else await sdk.haptics.notificationOccurred(kind);
}

export const miniAppFrameHost: FrameHost = {
  ready() {
    void sdk.actions.ready({});
  },
  async openUrl(url) {
    await sdk.actions.openUrl(url);
  },
  async viewCast(hash, authorUsername) {
    await sdk.actions.viewCast({ hash, ...(authorUsername ? { authorUsername } : {}) });
  },
  async haptic(kind) {
    try {
      await fireHaptic(kind);
    } catch {
      return;
    }
  },
  async composeCast(draft) {
    const result = await sdk.actions.composeCast(draft as Parameters<typeof sdk.actions.composeCast>[0]);
    return Boolean(result?.cast);
  },
  async signIn(nonce) {
    try {
      const { message, signature } = await sdk.actions.signIn({ nonce });
      return { message, signature };
    } catch (error) {
      if (error instanceof SignInCore.RejectedByUser) throw new SignInRejectedError();
      throw error;
    }
  },
};

function openInNewTab(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export const browserFrameHost: FrameHost = {
  ready() {},
  async openUrl(url) {
    openInNewTab(url);
  },
  async viewCast(hash) {
    openInNewTab(`${CAST_URL}/${hash}`);
  },
  async haptic() {},
  async composeCast({ text, embeds = [] }) {
    const params = new URLSearchParams({ text });
    embeds.forEach((embed) => params.append("embeds[]", embed));
    openInNewTab(`${COMPOSE_URL}?${params.toString()}`);
    return true;
  },
  async signIn(nonce) {
    const approvalTab = window.open("about:blank", "_blank");
    try {
      const { signInThroughRelay } = await import("./relaySignIn");
      return await signInThroughRelay(nonce, (url) => {
        if (approvalTab) approvalTab.location.href = url;
        else openInNewTab(url);
      });
    } catch (error) {
      approvalTab?.close();
      throw error;
    }
  },
};
