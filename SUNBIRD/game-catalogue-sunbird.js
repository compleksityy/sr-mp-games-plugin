// @description Search the game catalogue and view multiplayer status labels
// @version 1.0.0
// @author Compleksity
// @permissions gateway http

const DATA_URL = "https://imbypass.pw/mp/_games.json";
const TARGET_GUILD_ID = "1276133271079620720";
const CACHE_MS = 5 * 60 * 1000;

let cachedGames = null;
let cachedAt = 0;
let buttonRemover = null;
let commandRemover = null;

const gamepadIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11h4"/><path d="M8 9v4"/><path d="M15 12h.01"/><path d="M18 10h.01"/><path d="M6.5 6h11a4.5 4.5 0 0 1 4.4 5.4l-1.1 5.5a2.5 2.5 0 0 1-4.2 1.3L13 15h-2l-3.6 3.2a2.5 2.5 0 0 1-4.2-1.3l-1.1-5.5A4.5 4.5 0 0 1 6.5 6Z"/></svg>`;

async function getCurrentGuild(channelId) {
    if (!channelId) return null;
    try {
        const rows = await phoenix.stores.sql(
            "SELECT json_extract(CAST(v AS TEXT), '$.guild_id') AS guild_id FROM channels WHERE k LIKE ? LIMIT 1",
            `%:${String(channelId).padStart(20, "0")}`
        );
        return rows?.[0]?.guild_id ?? null;
    } catch (error) {
        phoenix.log.error(`Could not identify the current server: ${String(error)}`);
        return null;
    }
}

async function loadGames(force = false) {
    if (!force && cachedGames && Date.now() - cachedAt < CACHE_MS) return cachedGames;
    const response = await phoenix.fetch(DATA_URL, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Catalogue request failed with HTTP ${response.status}`);
    const data = response.json();
    if (!data || !Array.isArray(data.games)) throw new Error("The catalogue returned an unexpected data format");
    cachedGames = data.games.filter(game =>
        game && typeof game.AppId === "number" && typeof game.Name === "string"
    ).sort((a, b) => a.Name.localeCompare(b.Name));
    cachedAt = Date.now();
    return cachedGames;
}

function statusFor(game) {
    return game.Type || "No multiplayer status listed";
}

function showGame(game) {
    phoenix.ui.openPage({
        title: game.Name,
        sections: [
            {
                type: "text",
                title: "MULTIPLAYER DETAILS",
                text: `${game.Name}\n\n${game.UpdatedAt ? `Last updated ${game.UpdatedAt}` : "Update date unavailable"}\n\n${statusFor(game)}`
            },
            { type: "text", title: "GAME INFORMATION", text: `Steam App ID: ${game.AppId}` },
            {
                type: "buttons",
                buttons: [{ label: "Back to catalogue", onPress: () => showCatalogue(cachedGames || []) }]
            }
        ]
    });
}

function showCatalogue(games, query = "") {
    const term = query.trim().toLowerCase();
    const filtered = term ? games.filter(game => game.Name.toLowerCase().includes(term)) : games;
    const shown = filtered.slice(0, 100);
    const buttons = shown.map(game => ({
        label: `${game.Name} · ${statusFor(game)}`,
        onPress: () => showGame(game)
    }));
    const sections = [
        {
            type: "text",
            title: "GAME CATALOGUE",
            text: `${filtered.length} matching games${term ? ` for “${query}”` : ""}.\n\nTo search, use /game-catalogue with a query.`
        },
        {
            type: "buttons",
            title: "GAMES",
            buttons: buttons.length ? buttons : [{
                label: "No matching games",
                onPress: () => phoenix.ui.toast("Try a different search term.")
            }]
        }
    ];
    if (filtered.length > shown.length) {
        sections.push({
            type: "text",
            title: "MORE RESULTS",
            text: `Showing the first ${shown.length} results. Use /game-catalogue with a more specific query to narrow the list.`
        });
    }
    phoenix.ui.openPage({ title: "Game Catalogue", sections });
}

async function openCatalogue(channelId, query = "") {
    const guildId = await getCurrentGuild(channelId);
    if (guildId !== TARGET_GUILD_ID) {
        phoenix.ui.toast("Game Catalogue is only available in the configured server.");
        return;
    }
    try {
        phoenix.ui.toast("Loading game catalogue…");
        const games = await loadGames();
        showCatalogue(games, query);
    } catch (error) {
        phoenix.log.error(`Game catalogue failed to load: ${String(error)}`);
        phoenix.ui.toast(`Could not load game catalogue: ${String(error)}`);
    }
}

buttonRemover = phoenix.ui.addComposerButton({
    label: "Game Catalogue",
    icon: gamepadIcon,
    onPress: ctx => { void openCatalogue(ctx.channelId); }
});

commandRemover = phoenix.commands.register({
    name: "game-catalogue",
    description: "Search games and view multiplayer status labels",
    options: [{
        name: "query",
        description: "Game name to search for",
        type: "text",
        required: false,
        maxLength: 100
    }],
    async execute(_args, ctx) {
        await openCatalogue(ctx.channelId, String(ctx.options?.query ?? ""));
    }
});

phoenix.onUnload(() => {
    buttonRemover?.();
    commandRemover?.();
    buttonRemover = null;
    commandRemover = null;
    cachedGames = null;
});
