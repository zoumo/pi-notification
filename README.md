# Pi Notification

A [Pi](https://github.com/badlogic/pi-mono/tree/main/packages/coding-agent) extension that sends desktop notifications for agent start/end events.

## Features

- **Multi-backend support**: Superset terminal, OSC-capable terminals, native macOS notifications
- **Terminal auto-detection**: Automatically selects the correct notification method

## Supported Terminals

| Terminal | Support | Backend |
|----------|---------|---------|
| Superset | ✓ | Hook script |
| Ghostty | ✓ | OSC 777 |
| iTerm2 | ✓ | OSC 9 |
| Kitty | ✓ | OSC 99 |
| WezTerm | ✓ | OSC 777 |
| tmux (inside supported terminal) | ✓ | OSC passthrough |
| Terminal.app | ✓ | Native macOS |
| Alacritty | ✓ | Native macOS |
| Other terminals | ✓ | Native macOS fallback |

## Installation

```bash
# Clone to Pi extensions directory
git clone <repo-url> ~/.pi/extensions/pi-notification
```

## Usage

Just run `pi` as usual. Notifications are sent when the agent starts and finishes.

## Events

| Event | Description |
|-------|-------------|
| `agent_start` | Agent started processing |
| `agent_end` | Agent finished, waiting for input |

## Terminal Detection

The extension auto-detects your terminal via environment variables:

- **Superset**: `SUPERSET_TAB_ID` or `SUPERSET_HOME_DIR`
- **iTerm2**: `TERM_PROGRAM=iTerm.app` or `ITERM_SESSION_ID`
- **Kitty**: `KITTY_WINDOW_ID`
- **WezTerm**: `WEZTERM_UNIX_SOCKET`
- **Ghostty**: `TERM_PROGRAM` contains "ghostty" or `GHOSTTY_RESOURCES_DIR`
- **Terminal.app**: `TERM_PROGRAM=Apple_Terminal`

## tmux Support

For notifications inside tmux, ensure passthrough is enabled in your `~/.tmux.conf`:

```tmux
set -g allow-passthrough on
```

## Troubleshooting

### Notifications not appearing

1. Check if the extension is installed correctly
2. Verify your terminal supports notifications

### tmux notifications not working

Ensure `allow-passthrough on` is set and tmux is restarted.

## License

MIT