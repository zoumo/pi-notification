/**
 * Notification backends for Pi Notify extension
 */

import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

// ============================================================================
// Types
// ============================================================================

/**
 * Supported notification event types
 */
export type NotificationEventType = "agent_start" | "agent_end";

// ============================================================================
// Superset Backend
// ============================================================================

/**
 * Map event types to Superset hook event names
 */
const SUPERSET_EVENT_MAP: Record<NotificationEventType, string> = {
  agent_start: "Start",
  agent_end: "Stop",
};

/**
 * Send notification via Superset hook script
 */
export function sendSupersetNotification(
  title: string,
  body: string,
  eventType: NotificationEventType
): void {
  const supersetHome =
    process.env.SUPERSET_HOME_DIR || join(homedir(), ".superset");
  const notifyScript = join(supersetHome, "hooks", "notify.sh");

  const hookEventName = SUPERSET_EVENT_MAP[eventType];
  const payload = JSON.stringify({
    hook_event_name: hookEventName,
    title,
    body,
  });

  try {
    const child = spawn(notifyScript, [], {
      stdio: ["pipe", "ignore", "ignore"],
      detached: true,
    });

    child.stdin?.write(payload);
    child.stdin?.end();
    child.unref();

    child.on("error", (err) => {
      console.error("[pi-notification] Superset notification failed:", err);
    });
  } catch (error) {
    console.error("[pi-notification] Superset notification failed:", error);
  }
}

// ============================================================================
// OSC Backend
// ============================================================================

/**
 * Check if running inside tmux (cached at module load)
 */
const IN_TMUX = Boolean(process.env.TMUX);

/**
 * Wrap an OSC sequence for tmux passthrough
 */
function wrapForTmux(sequence: string): string {
  if (!IN_TMUX) return sequence;

  const escaped = sequence.split("\x1b").join("\x1b\x1b");
  return `\x1bPtmux;${escaped}\x1b\\`;
}

/**
 * Send notification via OSC 777 protocol (Ghostty, WezTerm)
 */
function notifyOSC777(title: string, body: string): void {
  const sTitle = title.replace(/;/g, ":").replace(/\n/g, " ").trim();
  const sBody = body.replace(/;/g, ":").replace(/\n/g, " ").trim();

  const sequence = `\x1b]777;notify;${sTitle};${sBody}\x07`;
  process.stdout.write(wrapForTmux(sequence));
}

/**
 * Send notification via OSC 9 protocol (iTerm2)
 */
function notifyOSC9(title: string, body: string): void {
  const message = `${title}: ${body}`.replace(/;/g, ":").replace(/\n/g, " ").trim();

  const sequence = `\x1b]9;${message}\x07`;
  process.stdout.write(wrapForTmux(sequence));
}

/**
 * Send notification via OSC 99 protocol (Kitty)
 */
function notifyOSC99(title: string, body: string): void {
  const sTitle = title.replace(/\x1b/g, "").replace(/\x07/g, "").trim();
  const sBody = body.replace(/\x1b/g, "").replace(/\x07/g, "").trim();

  const titleSequence = `\x1b]99;i=1:d=0;${sTitle}\x1b\\`;
  const bodySequence = `\x1b]99;i=1:p=body;${sBody}\x1b\\`;

  process.stdout.write(wrapForTmux(titleSequence));
  process.stdout.write(wrapForTmux(bodySequence));
}

/**
 * Send notification via OSC escape sequences
 */
export function sendOSCNotification(
  title: string,
  body: string,
  protocol: 777 | 9 | 99
): void {
  if (protocol === 777) {
    notifyOSC777(title, body);
  } else if (protocol === 9) {
    notifyOSC9(title, body);
  } else {
    notifyOSC99(title, body);
  }
}

// ============================================================================
// Native macOS Backend
// ============================================================================

/**
 * Send notification via native macOS Notification Center
 */
export function sendNativeNotification(title: string, body: string): void {
  const sTitle = title.replace(/"/g, '\\"');
  const sBody = body.replace(/"/g, '\\"');

  const script = `display notification "${sBody}" with title "${sTitle}"`;

  try {
    const child = spawn("osascript", ["-e", script], {
      detached: true,
      stdio: "ignore",
    });
    child.unref();

    child.on("error", (err) => {
      console.error("[pi-notification] Native notification failed:", err);
    });
  } catch (error) {
    console.error("[pi-notification] Native notification failed:", error);
  }
}
