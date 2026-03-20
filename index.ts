/**
 * Pi Notify Extension
 *
 * Sends desktop notifications for agent start/end events.
 * Supports: Superset terminal, OSC-capable terminals, native macOS notifications.
 */

import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { sendNotification, type NotificationEventType } from "./detect.js";

export default function (pi: ExtensionAPI) {
  /**
   * Send notification with session name in title
   */
  function notify(body: string, eventType: NotificationEventType): void {
    const sessionName = pi.getSessionName();
    const title = sessionName ? `Pi [${sessionName}]` : "Pi";
    sendNotification(title, body, eventType);
    console.log(`[pi-notification] ${eventType} notification sent`);
  }

  // Agent started processing
  pi.on("agent_start", async () => {
    try {
      notify("Started", "agent_start");
    } catch (error) {
      console.error("[pi-notification] agent_start handler failed:", error);
    }
  });

  // Agent finished waiting for input
  pi.on("agent_end", async () => {
    try {
      notify("Ready for input", "agent_end");
    } catch (error) {
      console.error("[pi-notification] agent_end handler failed:", error);
    }
  });
}