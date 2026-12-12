# Game Catalogue Plugins

This repository contains two implementations of a searchable game catalogue that displays multiplayer status labels from the source dataset.

## Repository layout

- `VENCORD/` — Vencord plugin source.
- `SUNBIRD/` — Sunbird plugin and installation notes.

## Data source

Game metadata is loaded from `https://imbypass.pw/mp/_games.json`. The plugins read game names, App IDs, status labels, update dates, and other available metadata. Labels are informational and may change independently of these plugins.

The plugins do not host or distribute game files or provide game downloads or multiplayer setup instructions.

## Vencord

The Vencord implementation adds a searchable catalogue modal to the chat bar in the configured Discord server. It displays artwork when available, status labels, and update information.

Files:
- `VENCORD/index.tsx` — chat button, catalogue modal, search, game details, and presentation.
- `VENCORD/native.ts` — native-process requests for the dataset and artwork.

See the [Vencord source folder](./VENCORD).

## Sunbird

The Sunbird implementation uses the Phoenix plugin API. It adds a composer button and the `/game-catalogue` command.

Files:
- `SUNBIRD/game-catalogue-sunbird.js` — plugin.
- `SUNBIRD/README.md` — installation, usage, and compatibility notes.

The Sunbird API currently provides a simpler native page UI, so this version does not reproduce the Vencord modal or display artwork. See the [Sunbird folder](./SUNBIRD).

## License

Apache-2.0. See [LICENSE](./LICENSE).
