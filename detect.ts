/**
 * Terminal detection and notification dispatch for Pi Notify extension
 */

import {
  sendSupersetNotification,
  sendOSCNotification,
  sendNativeNotification,
  type NotificationEventType,
} from "./notify.js";

export type { NotificationEventType };

// ============================================================================
// Types
// ============================================================================

/**
 * Terminal types we can detect
 */
export type TerminalType =
  | "superset"
  | "iterm2"
  | "kitty"
  | "wezterm"
  | "ghostty"
  | "terminal-app"
  | "alacritty"
  | "unknown";

/**
 * Terminal information
 */
export interface TerminalInfo {
  type: TerminalType;
  supportsOSC: boolean;
  oscProtocol?: 777 | 9 | 99;
  inTmux: boolean;
}

// ============================================================================
// Terminal Detection
// ============================================================================

/**
 * Cached terminal info (terminal type doesn't change during process lifetime)
 */
let cachedTerminal: TerminalInfo | null = null;

/**
 * Detect the current terminal based on environment variables
 */
export function detectTerminal(): TerminalInfo {
  if (cachedTerminal) return cachedTerminal;

  const env = process.env;

  // Check for Superset first (highest priority)
  if (env.SUPERSET_TAB_ID || env.SUPERSET_HOME_DIR) {
    cachedTerminal = {
      type: "superset",
      supportsOSC: false,
      inTmux: Boolean(env.TMUX),
    };
    return cachedTerminal;
  }

  const inTmux = Boolean(env.TMUX);

  // iTerm2
  if (env.TERM_PROGRAM === "iTerm.app" || env.ITERM_SESSION_ID) {
    cachedTerminal = {
      type: "iterm2",
      supportsOSC: true,
      oscProtocol: 9,
      inTmux,
    };
    return cachedTerminal;
  }

  // Kitty
  if (env.KITTY_WINDOW_ID) {
    cachedTerminal = {
      type: "kitty",
      supportsOSC: true,
      oscProtocol: 99,
      inTmux,
    };
    return cachedTerminal;
  }

  // WezTerm
  if (env.WEZTERM_UNIX_SOCKET) {
    cachedTerminal = {
      type: "wezterm",
      supportsOSC: true,
      oscProtocol: 777,
      inTmux,
    };
    return cachedTerminal;
  }

  // Ghostty
  if (env.TERM_PROGRAM?.toLowerCase().includes("ghostty") || env.GHOSTTY_RESOURCES_DIR) {
    cachedTerminal = {
      type: "ghostty",
      supportsOSC: true,
      oscProtocol: 777,
      inTmux,
    };
    return cachedTerminal;
  }

  // Terminal.app (macOS default)
  if (env.TERM_PROGRAM === "Apple_Terminal") {
    cachedTerminal = {
      type: "terminal-app",
      supportsOSC: false,
      inTmux,
    };
    return cachedTerminal;
  }

  // Alacritty
  if (env.ALCRITTY_WINDOW_ID) {
    cachedTerminal = {
      type: "alacritty",
      supportsOSC: false,
      inTmux,
    };
    return cachedTerminal;
  }

  // Unknown terminal
  cachedTerminal = {
    type: "unknown",
    supportsOSC: false,
    inTmux,
  };
  return cachedTerminal;
}

// ============================================================================
// Notification Dispatch
// ============================================================================

/**
 * Send notification using auto-detected backend
 */
export function sendNotification(
  title: string,
  body: string,
  eventType: NotificationEventType
): void {
  const terminal = detectTerminal();

  if (terminal.type === "superset") {
    sendSupersetNotification(title, body, eventType);
  } else if (terminal.supportsOSC && terminal.oscProtocol) {
    sendOSCNotification(title, body, terminal.oscProtocol);
  } else {
    sendNativeNotification(title, body);
  }
}