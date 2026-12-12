# SteamRIP Multiplayer

**Credits to @bypass_ on Discord for the main site's JSON list**

A Vencord userplugin that adds a searchable game catalogue to a configured Discord server. It displays game artwork, update information, and multiplayer capability labels.

## Features

- Adds a game catalogue button to the Discord chat bar.
- Limits the button to the configured Discord server.
- Searches the catalogue by game name.
- Displays multiplayer status labels from the source dataset.
- Shows game artwork when available, with Steam artwork as a fallback.
- Displays the game's last-updated date when provided.
- Uses a custom dark scrollbar and a dark interface with readable text.

## Data source

Game metadata is loaded from:

`https://imbypass.pw/mp/_games.json`

The plugin reads the dataset's game names, App IDs, status labels, update dates, and artwork URLs. The wording of status labels is provided by the dataset and may change independently of this plugin.

Artwork is requested through the plugin's native process. The plugin does not host or distribute game files.

## Requirements

- Discord desktop
- Vencord
- A local Vencord source checkout for building the userplugin

## Installation

1. Copy the `steamripmultiplayer` plugin folder into `src/userplugins/` in your Vencord checkout.
2. Build Vencord:
   ```powershell
   pnpm build
   ```
3. Fully close Discord.
4. Inject the build using your Vencord installation workflow.
5. Restart Discord and open the configured server.

For the Windows `pnpm` setup used during development, the equivalent build command is:

```powershell
npx.cmd --yes pnpm@12.15.0 build
```

## Development

The plugin is split across two files:

- `index.tsx` — chat bar button, catalogue modal, search, game details, and presentation.
- `native.ts` — native-process requests for the game dataset and artwork.

After making changes, rebuild Vencord and restart Discord to load the updated plugin.

## Notes

- The catalogue depends on the availability and format of the external JSON dataset.
- Game metadata and artwork may be missing or out of date.
- Multiplayer labels are informational metadata, not a guarantee that a particular game or setup will work.
- This plugin does not provide game downloads or multiplayer setup instructions.

## License

No license has been specified. Unless a license is added to this repository, standard copyright restrictions apply.
