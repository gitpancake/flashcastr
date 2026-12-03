import {
  SendNotificationRequest,
  sendNotificationResponseSchema,
} from "@farcaster/miniapp-sdk";
import { getUserNotificationDetails } from "~/lib/kv";
import { FrameNotificationSender, SendFrameNotificationResult } from "~/lib/notificationSender";

const appUrl = process.env.NEXT_PUBLIC_URL || "";

const frameNotificationSender: FrameNotificationSender = {
  async send({ fid, title, body }): Promise<SendFrameNotificationResult> {
    const notificationDetails = await getUserNotificationDetails(fid);
    if (!notificationDetails) {
      return { state: "no_token" };
    }

    const response = await fetch(notificationDetails.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        notificationId: crypto.randomUUID(),
        title,
        body,
        targetUrl: appUrl,
        tokens: [notificationDetails.token],
      } satisfies SendNotificationRequest),
    });

    const responseJson = await response.json();

    if (response.status === 200) {
      const responseBody = sendNotificationResponseSchema.safeParse(responseJson);
      if (responseBody.success === false) {
        // Malformed response
        return { state: "error", error: responseBody.error.issues };
      }

      if (responseBody.data.result.rateLimitedTokens.length) {
        // Rate limited
        return { state: "rate_limit" };
      }

      return { state: "success" };
    } else {
      // Error response
      return { state: "error", error: responseJson };
    }
  },
};

export async function sendFrameNotification({
  fid,
  title,
  body,
}: {
  fid: number;
  title: string;
  body: string;
}): Promise<SendFrameNotificationResult> {
  return frameNotificationSender.send({ fid, title, body });
}
