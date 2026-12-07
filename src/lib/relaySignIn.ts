import { createAppClient, viemConnector } from "@farcaster/auth-client";
import type { SignInProof } from "./frameHost";

const RELAY_URL = "https://relay.farcaster.xyz";
const SIGN_IN_TIMEOUT_MS = 5 * 60 * 1000;

export async function signInThroughRelay(nonce: string, showApproval: (url: string) => void): Promise<SignInProof> {
  const client = createAppClient({ relay: RELAY_URL, ethereum: viemConnector() });
  const channel = await client.createChannel({
    siweUri: window.location.origin,
    domain: window.location.hostname,
    nonce,
  });
  if (channel.isError || !channel.data) throw new Error("Could not start Farcaster sign-in");

  showApproval(channel.data.url);

  const status = await client.watchStatus({
    channelToken: channel.data.channelToken,
    timeout: SIGN_IN_TIMEOUT_MS,
  });
  const isCompleted = !status.isError && status.data?.state === "completed";
  if (!isCompleted || !status.data.message || !status.data.signature) {
    throw new Error("Farcaster sign-in was not completed");
  }
  return { message: status.data.message, signature: status.data.signature };
}
