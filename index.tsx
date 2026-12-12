import { ChatBarButton } from "@api/ChatButtons";
import {
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalRoot,
    ModalSize,
    openModal
} from "@utils/modal";
import definePlugin, { PluginNative } from "@utils/types";
import { React } from "@webpack/common";

const TARGET_GUILD_ID = "1276133271079620720";
const Native = VencordNative.pluginHelpers.SteamRIPMultiplayer as PluginNative<typeof import("./native")>;

type Game = {
    AppId: number;
    Name: string;
    Type?: string;
    UpdatedAt?: string;
    ArtUrl?: string;
};

type Dataset = {
    last_edited?: string;
    games: Game[];
};

function GameIcon() {
    return (
        <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M6 11h4" />
            <path d="M8 9v4" />
            <path d="M15 12h.01" />
            <path d="M18 10h.01" />
            <path d="M6.5 6h11a4.5 4.5 0 0 1 4.4 5.4l-1.1 5.5a2.5 2.5 0 0 1-4.2 1.3L13 15h-2l-3.6 3.2a2.5 2.5 0 0 1-4.2-1.3l-1.1-5.5A4.5 4.5 0 0 1 6.5 6Z" />
        </svg>
    );
}

const whiteText: React.CSSProperties = {
    color: "#ffffff"
};

const panelStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    padding: 4,
    color: "#ffffff"
};

const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: 12,
    borderRadius: 6,
    border: "1px solid #454545",
    background: "#181818",
    color: "#ffffff",
    caretColor: "#ffffff",
    outline: "none",
    fontSize: 14
};

const resultStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: 10,
    textAlign: "left",
    border: "1px solid #303030",
    borderRadius: 6,
    background: "#181818",
    color: "#ffffff",
    cursor: "pointer"
};

const mutedStyle: React.CSSProperties = {
    color: "#c5c5c5",
    fontSize: 12
};

const statusStyle: React.CSSProperties = {
    display: "inline-flex",
    alignSelf: "flex-start",
    padding: "7px 10px",
    borderRadius: 6,
    background: "#29243d",
    color: "#d8caff",
    fontSize: 13,
    fontWeight: 600
};

function GameArtwork({ appId, name, large = false }: { appId: number; name: string; large?: boolean }) {
    const [src, setSrc] = React.useState<string | null>(null);

    React.useEffect(() => {
        let active = true;
        void Native.fetchGameArtwork(appId).then(result => {
            if (active) setSrc(result);
        }).catch(() => {
            if (active) setSrc(null);
        });
        return () => {
            active = false;
        };
    }, [appId]);

    if (!src) {
        return (
            <div
                aria-label={`${name} artwork unavailable`}
                style={{
                    width: large ? "100%" : 80,
                    height: large ? 220 : 45,
                    flexShrink: 0,
                    borderRadius: 6,
                    background: "#292929",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#bdbdbd",
                    fontSize: 11
                }}
            >
                {large ? "Artwork unavailable" : "No image"}
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={`${name} artwork`}
            style={{
                width: large ? "100%" : 80,
                height: large ? 220 : 45,
                flexShrink: 0,
                objectFit: "cover",
                borderRadius: 6,
                background: "#292929"
            }}
        />
    );
}

function GameModal({ rootProps }: { rootProps: any }) {
    const [games, setGames] = React.useState<Game[]>([]);
    const [query, setQuery] = React.useState("");
    const [selected, setSelected] = React.useState<Game | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState("");
    const [lastEdited, setLastEdited] = React.useState("");

    const loadGames = React.useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await Native.fetchGames() as Dataset;
            if (!Array.isArray(data.games)) throw new Error("Invalid game data format");
            setGames(data.games.filter(game =>
                typeof game?.AppId === "number" && typeof game?.Name === "string"
            ));
            setLastEdited(data.last_edited ?? "");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load game data.");
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        void loadGames();
    }, [loadGames]);

    const filteredGames = React.useMemo(() => {
        const term = query.trim().toLowerCase();
        return (term ? games.filter(game => game.Name.toLowerCase().includes(term)) : games).slice(0, 100);
    }, [games, query]);

    return (
        <ModalRoot {...rootProps} size={ModalSize.MEDIUM}>
            <ModalHeader>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", color: "#ffffff" }}>
                    <h2 style={{ margin: 0, color: "#ffffff" }}>Game Catalogue</h2>
                    <ModalCloseButton onClick={rootProps.onClose} />
                </div>
            </ModalHeader>
            <ModalContent>
                <div style={panelStyle}>
                    <input
                        type="text"
                        value={query}
                        onChange={event => setQuery(event.currentTarget.value)}
                        placeholder="Search games..."
                        aria-label="Search games"
                        style={inputStyle}
                    />

                    {loading && <div style={whiteText}>Loading games...</div>}

                    {error && (
                        <div style={{ color: "#ff7777" }}>
                            {error}
                            <button type="button" onClick={() => void loadGames()} style={{ marginLeft: 8 }}>
                                Retry
                            </button>
                        </div>
                    )}

                    {!loading && !error && (
                        <div style={mutedStyle}>
                            {games.length.toLocaleString()} games available
                            {lastEdited && ` · Updated ${lastEdited}`}
                        </div>
                    )}

                    {selected && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 12, color: "#ffffff" }}>
                            <GameArtwork appId={selected.AppId} name={selected.Name} large />
                            <div style={{ fontSize: 11, letterSpacing: 1.5, color: "#c5b5ff", fontWeight: 700 }}>
                                MULTIPLAYER DETAILS
                            </div>
                            <h3 style={{ margin: 0, color: "#ffffff" }}>{selected.Name}</h3>
                            <div style={mutedStyle}>
                                Last updated {selected.UpdatedAt || "unknown"}
                            </div>
                            <div style={statusStyle}>
                                {selected.Type || "No multiplayer status listed"}
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                style={{ padding: 10, cursor: "pointer", color: "#ffffff", background: "#292929", border: "1px solid #454545", borderRadius: 6 }}
                            >
                                Back to games
                            </button>
                        </div>
                    )}

                    {!selected && !loading && !error && (
                        <>
                            <style>{`
                                .steamrip-game-list {
                                    display: flex;
                                    flex-direction: column;
                                    gap: 6px;
                                    max-height: 350px;
                                    overflow-y: auto;
                                    overflow-x: hidden;
                                    padding-right: 7px;
                                    scrollbar-width: thin;
                                    scrollbar-color: #9b83f5 #202020;
                                }
                                .steamrip-game-list::-webkit-scrollbar {
                                    width: 9px;
                                }
                                .steamrip-game-list::-webkit-scrollbar-track {
                                    background: #202020;
                                    border-radius: 10px;
                                }
                                .steamrip-game-list::-webkit-scrollbar-thumb {
                                    background: #8068d8;
                                    border: 2px solid #202020;
                                    border-radius: 10px;
                                }
                                .steamrip-game-list::-webkit-scrollbar-thumb:hover {
                                    background: #a18cf5;
                                }
                            `}</style>
                            <div className="steamrip-game-list">
                            {filteredGames.map(game => (
                                <button
                                    key={game.AppId}
                                    type="button"
                                    style={resultStyle}
                                    onClick={() => setSelected(game)}
                                >
                                    <GameArtwork appId={game.AppId} name={game.Name} />
                                    <span style={{ flex: 1, color: "#ffffff" }}>{game.Name}</span>
                                    {game.Type && (
                                        <span style={{ fontSize: 11, color: "#d0d0d0" }}>{game.Type}</span>
                                    )}
                                </button>
                            ))}
                            {filteredGames.length === 0 && <div style={whiteText}>No matching games found.</div>}
                            {filteredGames.length === 100 && (
                                <div style={mutedStyle}>Showing the first 100 matches.</div>
                            )}
                            </div>
                        </>
                    )}
                </div>
            </ModalContent>
        </ModalRoot>
    );
}

export default definePlugin({
    name: "SteamRIPMultiplayer",
    description: "Adds a searchable game list with multiplayer status labels.",
    authors: [{ name: "Dane", id: 0n }],
    chatBarButton: {
        icon: GameIcon,
        render: ({ channel }) => {
            if (channel?.guild_id !== TARGET_GUILD_ID) return null;

            return (
                <ChatBarButton
                    tooltip="Game Catalogue"
                    onClick={() => openModal(props => <GameModal rootProps={props} />)}
                >
                    <GameIcon />
                </ChatBarButton>
            );
        }
    }
});
