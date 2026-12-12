# Game Catalogue for Sunbird

A custom JavaScript plugin for Sunbird, the plugin platform for Discord Phoenix.

## Features

- Adds a controller button beside the message composer.
- Restricts the button and slash command to the configured Discord server.
- Searches games with `/game-catalogue query:<name>`.
- Displays game names, App IDs, update dates, and multiplayer status labels.
- Caches the game dataset for five minutes.

## Sunbird compatibility notes

Sunbird plugins run in a sandboxed QuickJS runtime and use the `phoenix` API. This is not a Vencord plugin and cannot use Vencord's React components or Electron APIs.

The native `openPage` UI supports text and action buttons, but does not expose a general-purpose image element or embedded search input. This port uses the native page and slash-command search rather than reproducing the Vencord modal. Artwork is not shown.

## Install

1. Save `game-catalogue-sunbird.js`.
2. Open Discord Phoenix through Sunbird.
3. Go to **Settings → Sunbird**.
4. Choose the option to install a custom plugin from a file.
5. Select the JavaScript file and enable it.

The plugin requests `http` to retrieve the dataset and `gateway` to identify the current server from Phoenix's local channel cache.

## Use

- In the configured server, press the controller button beside the message composer.
- Or run `/game-catalogue` and optionally provide a game name in `query`.
- Select a result to view its multiplayer status and update date.

## Data source

`https://imbypass.pw/mp/_games.json`

The plugin reads game names, App IDs, update dates, and status labels from the dataset. Labels are informational metadata supplied by that source.

## Limitations

- Requires the source endpoint to remain available and preserve its JSON structure.
- The current `openPage` API does not support embedded game artwork or custom CSS.
- The server restriction depends on Phoenix having the current channel in its local cache. If the guild cannot be identified, the plugin fails closed.
