import type { IpcMainInvokeEvent } from "electron";

const DATA_URL = "https://imbypass.pw/mp/_games.json";
const STEAM_ART_URL = (appId: number) =>
    `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/header.jpg`;

export async function fetchGames(_event: IpcMainInvokeEvent) {
    const response = await fetch(DATA_URL, {
        headers: { Accept: "application/json" }
    });

    if (!response.ok) {
        throw new Error(`Game data request failed: HTTP ${response.status}`);
    }

    const data: unknown = await response.json();

    if (
        typeof data !== "object" ||
        data === null ||
        !("games" in data) ||
        !Array.isArray(data.games)
    ) {
        throw new Error("Unexpected game data format");
    }

    return data;
}

export async function fetchGameArtwork(_event: IpcMainInvokeEvent, appId: number) {
    if (!Number.isInteger(appId) || appId <= 0) {
        throw new Error("Invalid Steam App ID");
    }

    const response = await fetch(STEAM_ART_URL(appId));

    if (!response.ok) {
        return null;
    }

    const contentType = response.headers.get("content-type") ?? "image/jpeg";
    if (!contentType.startsWith("image/")) {
        return null;
    }

    const bytes = Buffer.from(await response.arrayBuffer());
    return `data:${contentType};base64,${bytes.toString("base64")}`;
}
