import { createAppClient, viemConnector } from "@farcaster/auth-client";
import sdk, { SignIn as SignInCore } from "@farcaster/miniapp-sdk";

export interface CastDraft {
  text: string;
  embeds?: string[];
}

export interface SignInProof {
  message: string;
  signature: string;
}

export interface FrameHost {
  openUrl(url: string): Promise<void>;
  composeCast(draft: CastDraft): Promise<void>;
  signIn(nonce: string): Promise<SignInProof>;
  ready(): void;
}

export class SignInRejectedError extends Error {}

const COMPOSE_URL = "https://warpcast.com/~/compose";
const RELAY_URL = "https://relay.farcaster.xyz";
const SIGN_IN_TIMEOUT_MS = 5 * 60 * 1000;

export const miniAppFrameHost: FrameHost = {
  ready() {
    void sdk.actions.ready({});
  },
  async openUrl(url) {
    await sdk.actions.openUrl(url);
  },
  async composeCast(draft) {
    await sdk.actions.composeCast(draft as Parameters<typeof sdk.actions.composeCast>[0]);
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
  async composeCast({ text, embeds = [] }) {
    const params = new URLSearchParams({ text });
    embeds.forEach((embed) => params.append("embeds[]", embed));
    openInNewTab(`${COMPOSE_URL}?${params.toString()}`);
  },
  async signIn(nonce) {
    const approvalTab = window.open("about:blank", "_blank");
    try {
      const client = createAppClient({ relay: RELAY_URL, ethereum: viemConnector() });
      const channel = await client.createChannel({
        siweUri: window.location.origin,
        domain: window.location.hostname,
        nonce,
      });
      if (channel.isError || !channel.data) throw new Error("Could not start Farcaster sign-in");

      if (approvalTab) approvalTab.location.href = channel.data.url;
      else openInNewTab(channel.data.url);

      const status = await client.watchStatus({
        channelToken: channel.data.channelToken,
        timeout: SIGN_IN_TIMEOUT_MS,
      });
      const isCompleted = !status.isError && status.data?.state === "completed";
      if (!isCompleted || !status.data.message || !status.data.signature) {
        throw new Error("Farcaster sign-in was not completed");
      }
      return { message: status.data.message, signature: status.data.signature };
    } catch (error) {
      approvalTab?.close();
      throw error;
    }
  },
};
