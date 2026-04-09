import { useState, useEffect } from "react";

// Official Pittsburgh Pirates colors
const GOLD   = "#FDB827"; // Pirates gold
const BLACK  = "#000000"; // Pirates black
const WHITE  = "#FFFFFF"; // Pirates white
const DARK   = "#111111"; // Near black background
const CARD   = "#1c1c1c"; // Card background
const CARD2  = "#252525"; // Slightly lighter card
const MUTED  = "#888888"; // Muted text
const GOLD_DIM = "#FDB82733";

const emptyBatting  = { ab: "", h: "", bb: "", k: "", hr: "" };
const emptyPitching = { ip: "", bb: "", k: "", pitches: "" };
const emptyScore    = { us: "", them: "" };

const CALENDAR_GAMES = [
  { id: 1,  date: "2026-04-14", opponent: "Cubs",      home: false },
  { id: 2,  date: "2026-04-16", opponent: "Mariners",  home: false },
  { id: 3,  date: "2026-04-28", opponent: "Cardinals", home: true  },
  { id: 4,  date: "2026-04-30", opponent: "Cubs",      home: true  },
  { id: 5,  date: "2026-05-05", opponent: "Mariners",  home: true  },
  { id: 6,  date: "2026-05-07", opponent: "Cardinals", home: false },
  { id: 7,  date: "2026-05-12", opponent: "Cubs",      home: false },
  { id: 8,  date: "2026-05-14", opponent: "Mariners",  home: false },
  { id: 9,  date: "2026-05-19", opponent: "Cardinals", home: true  },
  { id: 10, date: "2026-05-21", opponent: "Cubs",      home: true  },
  { id: 11, date: "2026-05-26", opponent: "Mariners",  home: true  },
  { id: 12, date: "2026-05-28", opponent: "Cardinals", home: false },
].map(g => ({ ...g, batting: { ...emptyBatting }, pitching: { ...emptyPitching }, score: { ...emptyScore } }));

const inputStyle = {
  width: "100%",
  background: "#0d0d0d",
  border: `1px solid #333`,
  borderRadius: "6px",
  color: WHITE,
  padding: "10px 12px",
  fontSize: "15px",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

const btnPrimary = {
  background: GOLD,
  color: BLACK,
  border: "none",
  borderRadius: "6px",
  padding: "10px 20px",
  fontWeight: "900",
  fontSize: "12px",
  cursor: "pointer",
  letterSpacing: "0.07em",
  textTransform: "uppercase",
};

const btnSecondary = {
  background: "transparent",
  color: MUTED,
  border: "1px solid #333",
  borderRadius: "6px",
  padding: "10px 20px",
  fontWeight: "bold",
  fontSize: "12px",
  cursor: "pointer",
  letterSpacing: "0.07em",
  textTransform: "uppercase",
};

// Pirates "P" logo as inline SVG
function PiratesLogo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="50" fill={BLACK} />
      <circle cx="50" cy="50" r="42" fill={GOLD} />
      <circle cx="50" cy="50" r="34" fill={BLACK} />
      {/* P letter */}
      <text x="50" y="67" textAnchor="middle" fontSize="48" fontWeight="900"
        fontFamily="Georgia, serif" fill={GOLD} stroke={WHITE} strokeWidth="1.5">P</text>
    </svg>
  );
}

function StatCard({ label, value, gold, dim }) {
  return (
    <div style={{
      background: gold ? `linear-gradient(135deg, #2a2000 0%, #1c1500 100%)` : CARD,
      border: `1px solid ${gold ? GOLD + "66" : "#2e2e2e"}`,
      borderRadius: "8px",
      padding: "14px 10px",
      textAlign: "center",
    }}>
      <div style={{
        fontSize: "24px",
        fontWeight: "900",
        color: gold ? GOLD : WHITE,
        lineHeight: 1,
        fontFamily: "Georgia, serif",
      }}>{value}</div>
      <div style={{
        fontSize: "10px",
        color: MUTED,
        textTransform: "uppercase",
        letterSpacing: "0.12em",
        marginTop: "5px",
        fontWeight: "bold",
      }}>{label}</div>
    </div>
  );
}

function GameRow({ game, onSave }) {
  const [open, setOpen]         = useState(false);
  const [editing, setEditing]   = useState(false);
  const [statMode, setStatMode] = useState("batting");
  const [localBatting, setLocalBatting]   = useState({ ...game.batting });
  const [localPitching, setLocalPitching] = useState({ ...game.pitching });
  const [localScore, setLocalScore]       = useState({ ...game.score });

  const startEdit = () => {
    setLocalBatting({ ...game.batting });
    setLocalPitching({ ...game.pitching });
    setLocalScore({ ...game.score });
    setEditing(true);
    setOpen(true);
  };

  const handleSave = () => {
    onSave(game.id, localBatting, localPitching, localScore);
    setEditing(false);
  };

  const dateStr = new Date(game.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const dayStr  = new Date(game.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
  const hasStats = Object.values(game.batting).some(v => v !== "");
  const hasScore = game.score.us !== "" && game.score.them !== "";
  const won = hasScore && Number(game.score.us) > Number(game.score.them);
  const lost = hasScore && Number(game.score.us) < Number(game.score.them);
  const isPast   = new Date(game.date + "T23:59:59") < new Date();

  return (
    <div style={{
      background: CARD,
      border: `1px solid ${open ? GOLD + "88" : hasStats ? GOLD + "33" : "#2a2a2a"}`,
      borderRadius: "10px",
      marginBottom: "8px",
      overflow: "hidden",
      transition: "border-color 0.2s",
    }}>
      {/* Row header */}
      <div onClick={() => setOpen(!open)} style={{
        display: "flex", alignItems: "center", padding: "13px 15px", cursor: "pointer", gap: "12px",
      }}>
        {/* Date badge */}
        <div style={{
          background: open ? GOLD : "#2a2a2a",
          border: `1px solid ${open ? GOLD : "#3a3a3a"}`,
          borderRadius: "7px",
          padding: "5px 9px",
          minWidth: "62px",
          textAlign: "center",
          transition: "all 0.15s",
        }}>
          <div style={{ fontSize: "12px", color: open ? BLACK : GOLD, fontWeight: "900", letterSpacing: "0.02em" }}>{dateStr}</div>
          <div style={{ fontSize: "9px", color: open ? BLACK + "bb" : MUTED, textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: "bold" }}>{dayStr}</div>
        </div>

        {/* Opponent */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "9px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "2px", fontWeight: "bold" }}>
            {game.home ? "🏠 Home" : "✈️ Away"}
          </div>
          <div style={{ fontWeight: "900", fontSize: "16px", fontFamily: "Georgia, serif", color: WHITE }}>
            vs. {game.opponent}
          </div>
        </div>

        {/* Stat preview */}
        {hasScore && (
          <div style={{
            background: won ? "#1a3a1a" : lost ? "#3a1a1a" : "#2a2a2a",
            border: `1px solid ${won ? "#2ecc71" : lost ? "#e63946" : "#444"}`,
            borderRadius: "6px", padding: "4px 10px", textAlign: "center",
          }}>
            <div style={{ fontSize: "14px", fontWeight: "900", color: won ? "#2ecc71" : lost ? "#e63946" : WHITE, fontFamily: "Georgia, serif" }}>
              {game.score.us}–{game.score.them}
            </div>
            <div style={{ fontSize: "9px", color: won ? "#2ecc71" : lost ? "#e63946" : MUTED, fontWeight: "bold", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              {won ? "W" : lost ? "L" : "T"}
            </div>
          </div>
        )}
        {hasStats && !hasScore && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "15px", color: GOLD, fontWeight: "900", fontFamily: "Georgia, serif" }}>
              {game.batting.h || 0}-{game.batting.ab || 0}
            </div>
            <div style={{ fontSize: "10px", color: MUTED, fontWeight: "bold" }}>
              {Number(game.batting.hr) > 0 ? `${game.batting.hr} HR 🔥` : ""}
            </div>
          </div>
        )}
        {!hasStats && !hasScore && (
          <div style={{ fontSize: "11px", color: isPast ? "#444" : GOLD + "99", fontStyle: "italic" }}>
            {isPast ? "no stats" : "upcoming"}
          </div>
        )}

        <div style={{ color: GOLD, fontSize: "12px", marginLeft: "2px" }}>{open ? "▲" : "▼"}</div>
      </div>

      {/* Expanded */}
      {open && (
        <div style={{ padding: "0 15px 16px", borderTop: `1px solid #2a2a2a` }}>

          {/* Score entry */}
          <div style={{ marginBottom: "14px" }}>
            <div style={{ fontSize: "10px", color: GOLD, textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: "900", marginBottom: "8px" }}>
              Final Score
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "9px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px", fontWeight: "bold" }}>Pirates</div>
                <input type="number" min="0"
                  value={editing ? localScore.us : (game.score.us || "")}
                  placeholder="0"
                  onChange={e => editing && setLocalScore({ ...localScore, us: e.target.value })}
                  onFocus={() => !editing && startEdit()}
                  style={{ ...inputStyle, background: editing ? "#1a1400" : "#0d0d0d", borderColor: editing ? GOLD + "88" : "#333", fontSize: "20px", fontWeight: "900", textAlign: "center" }}
                />
              </div>
              <div style={{ fontSize: "20px", color: MUTED, fontWeight: "900", marginTop: "16px" }}>–</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "9px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px", fontWeight: "bold" }}>{game.opponent}</div>
                <input type="number" min="0"
                  value={editing ? localScore.them : (game.score.them || "")}
                  placeholder="0"
                  onChange={e => editing && setLocalScore({ ...localScore, them: e.target.value })}
                  onFocus={() => !editing && startEdit()}
                  style={{ ...inputStyle, background: editing ? "#1a1400" : "#0d0d0d", borderColor: editing ? GOLD + "88" : "#333", fontSize: "20px", fontWeight: "900", textAlign: "center" }}
                />
              </div>
            </div>
          </div>

          {/* Tab toggle */}
          <div style={{ display: "flex", borderRadius: "8px", overflow: "hidden", border: `1px solid #333`, margin: "14px 0 12px" }}>
            {["batting", "pitching"].map(tab => (
              <button key={tab} onClick={() => setStatMode(tab)} style={{
                flex: 1, padding: "9px",
                background: statMode === tab ? GOLD : "transparent",
                color: statMode === tab ? BLACK : MUTED,
                border: "none", fontWeight: "900", fontSize: "12px",
                cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.1em",
                transition: "all 0.15s",
              }}>{tab}</button>
            ))}
          </div>

          {/* Batting inputs */}
          {statMode === "batting" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px" }}>
              {[["ab","At Bats"],["h","Hits"],["bb","Walks"],["k","Strikeouts"],["hr","Home Runs"]].map(([key, label]) => (
                <div key={key}>
                  <div style={{ fontSize: "9px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "4px", fontWeight: "bold" }}>{label}</div>
                  <input type="number" min="0"
                    value={editing ? localBatting[key] : (game.batting[key] || "")}
                    placeholder="0"
                    onChange={e => editing && setLocalBatting({ ...localBatting, [key]: e.target.value })}
                    onFocus={() => !editing && startEdit()}
                    style={{ ...inputStyle, background: editing ? "#1a1400" : "#0d0d0d", borderColor: editing ? GOLD + "88" : "#333" }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Pitching inputs */}
          {statMode === "pitching" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px" }}>
              {[["ip","Inn. Pitched"],["bb","Walks"],["k","Strikeouts"],["pitches","Total Pitches"]].map(([key, label]) => (
                <div key={key}>
                  <div style={{ fontSize: "9px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "4px", fontWeight: "bold" }}>{label}</div>
                  <input type="number" min="0"
                    value={editing ? localPitching[key] : (game.pitching[key] || "")}
                    placeholder="0"
                    onChange={e => editing && setLocalPitching({ ...localPitching, [key]: e.target.value })}
                    onFocus={() => !editing && startEdit()}
                    style={{ ...inputStyle, background: editing ? "#1a1400" : "#0d0d0d", borderColor: editing ? GOLD + "88" : "#333" }}
                  />
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
            {editing ? (
              <>
                <button onClick={handleSave} style={btnPrimary}>Save Stats</button>
                <button onClick={() => setEditing(false)} style={btnSecondary}>Cancel</button>
              </>
            ) : (
              <button onClick={startEdit} style={btnPrimary}>Enter Stats</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PiratesTracker() {
  const [games, setGames] = useState(() => {
    try {
      const saved = localStorage.getItem("pirates-games");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return CALENDAR_GAMES;
  });
  const [addingGame, setAddingGame] = useState(false);
  const [newGame, setNewGame]       = useState({ date: "", opponent: "", home: true });
  const [activeTab, setActiveTab]   = useState("games");

  // Persist games to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("pirates-games", JSON.stringify(games));
    } catch (e) {}
  }, [games]);

  const saveStats = (id, batting, pitching, score) => {
    setGames(games.map(g => g.id === id ? { ...g, batting, pitching, score } : g));
  };

  const addGame = () => {
    if (!newGame.date || !newGame.opponent) return;
    setGames([...games, {
      id: Date.now(), date: newGame.date, opponent: newGame.opponent,
      home: newGame.home, batting: { ...emptyBatting }, pitching: { ...emptyPitching }, score: { ...emptyScore },
    }]);
    setNewGame({ date: "", opponent: "", home: true });
    setAddingGame(false);
  };

  const totals = games.reduce((acc, g) => {
    acc.ab += Number(g.batting.ab)||0;  acc.h   += Number(g.batting.h)||0;
    acc.bb += Number(g.batting.bb)||0;  acc.k   += Number(g.batting.k)||0;
    acc.hr += Number(g.batting.hr)||0;
    acc.ip  += Number(g.pitching.ip)||0; acc.pbb += Number(g.pitching.bb)||0;
    acc.pk  += Number(g.pitching.k)||0;  acc.pitches += Number(g.pitching.pitches)||0;
    return acc;
  }, { ab:0,h:0,bb:0,k:0,hr:0,ip:0,pbb:0,pk:0,pitches:0 });

  const avg = totals.ab > 0 ? (totals.h / totals.ab).toFixed(3).replace(/^0/, "") : "---";
  const gamesPlayed = games.filter(g => Object.values(g.batting).some(v => v !== "")).length;
  const sortedGames = [...games].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div style={{ minHeight: "100vh", background: DARK, fontFamily: "'Georgia', serif", color: WHITE }}>

      {/* ── Header ── */}
      <div style={{
        background: BLACK,
        borderBottom: `4px solid ${GOLD}`,
        padding: "16px 20px",
        display: "flex", alignItems: "center", gap: "14px",
        position: "sticky", top: 0, zIndex: 100,
        boxShadow: `0 4px 24px rgba(0,0,0,0.9)`,
      }}>
        <PiratesLogo size={48} />
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: "21px", fontWeight: "900", color: GOLD,
            textTransform: "uppercase", letterSpacing: "0.06em", lineHeight: 1,
            fontFamily: "Georgia, serif",
          }}>Pittsburgh Pirates</div>
          <div style={{ fontSize: "11px", color: WHITE + "88", marginTop: "3px", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: "bold" }}>
            Minor League · 2026 Season
          </div>
        </div>
        <button onClick={() => setAddingGame(true)} style={{ ...btnPrimary, padding: "9px 14px" }}>+ Game</button>
      </div>

      <div style={{ maxWidth: "680px", margin: "0 auto", padding: "16px 14px" }}>

        {/* ── Add Game Panel ── */}
        {addingGame && (
          <div style={{
            background: CARD, border: `2px solid ${GOLD}`,
            borderRadius: "12px", padding: "20px", marginBottom: "18px",
          }}>
            <div style={{ color: GOLD, fontWeight: "900", fontSize: "15px", marginBottom: "14px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Add New Game
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "12px" }}>
              <div style={{ flex: "1 1 130px" }}>
                <div style={{ fontSize: "10px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px", fontWeight: "bold" }}>Date</div>
                <input type="date" value={newGame.date} onChange={e => setNewGame({ ...newGame, date: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ flex: "2 1 180px" }}>
                <div style={{ fontSize: "10px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "4px", fontWeight: "bold" }}>Opponent</div>
                <input type="text" placeholder="e.g. Red Sox" value={newGame.opponent}
                  onChange={e => setNewGame({ ...newGame, opponent: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
              {["Home","Away"].map(loc => (
                <button key={loc} onClick={() => setNewGame({ ...newGame, home: loc === "Home" })} style={{
                  ...btnSecondary,
                  background: (loc === "Home") === newGame.home ? GOLD + "22" : "transparent",
                  color: (loc === "Home") === newGame.home ? GOLD : MUTED,
                  borderColor: (loc === "Home") === newGame.home ? GOLD : "#333",
                  fontWeight: "900",
                }}>{loc === "Home" ? "🏠 Home" : "✈️ Away"}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button onClick={addGame} style={btnPrimary}>Add Game</button>
              <button onClick={() => setAddingGame(false)} style={btnSecondary}>Cancel</button>
            </div>
          </div>
        )}

        {/* ── Tabs ── */}
        <div style={{
          display: "flex", borderRadius: "9px", overflow: "hidden",
          border: `1px solid #2e2e2e`, marginBottom: "18px", background: CARD,
        }}>
          {[["games","📋 Schedule"],["season","📊 Season Stats"]].map(([key, label]) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{
              flex: 1, padding: "11px",
              background: activeTab === key ? GOLD : "transparent",
              color: activeTab === key ? BLACK : MUTED,
              border: "none", fontWeight: "900", fontSize: "13px",
              cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.08em",
              transition: "all 0.15s",
            }}>{label}</button>
          ))}
        </div>

        {/* ── SCHEDULE TAB ── */}
        {activeTab === "games" && (
          <div>
            <div style={{ fontSize: "10px", color: MUTED, textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: "12px", fontWeight: "bold" }}>
              {games.length} Games · {gamesPlayed} with stats entered
            </div>
            {sortedGames.map(game => (
              <GameRow key={game.id} game={game} onSave={saveStats} />
            ))}
          </div>
        )}

        {/* ── SEASON STATS TAB ── */}
        {activeTab === "season" && (
          <div>
            {/* Gold divider label */}
            <div style={{
              display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px",
            }}>
              <div style={{ flex: 1, height: "1px", background: GOLD + "44" }} />
              <div style={{ fontSize: "10px", color: GOLD, textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: "900" }}>
                ⚾ Batting — {gamesPlayed} games
              </div>
              <div style={{ flex: 1, height: "1px", background: GOLD + "44" }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "9px", marginBottom: "22px" }}>
              <StatCard label="AVG" value={avg} gold />
              <StatCard label="At Bats" value={totals.ab || "—"} />
              <StatCard label="Hits" value={totals.h || "—"} />
              <StatCard label="Walks" value={totals.bb || "—"} />
              <StatCard label="Strikeouts" value={totals.k || "—"} />
              <StatCard label="Home Runs" value={totals.hr || "—"} gold={Number(totals.hr) > 0} />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <div style={{ flex: 1, height: "1px", background: GOLD + "44" }} />
              <div style={{ fontSize: "10px", color: GOLD, textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: "900" }}>
                ⚾ Pitching
              </div>
              <div style={{ flex: 1, height: "1px", background: GOLD + "44" }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "9px", marginBottom: "28px" }}>
              <StatCard label="Inn. Pitched" value={totals.ip || "—"} gold />
              <StatCard label="Walks" value={totals.pbb || "—"} />
              <StatCard label="Strikeouts" value={totals.pk || "—"} />
              <StatCard label="Total Pitches" value={totals.pitches || "—"} />
            </div>

            {/* Game log */}
            {gamesPlayed > 0 && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                  <div style={{ flex: 1, height: "1px", background: GOLD + "44" }} />
                  <div style={{ fontSize: "10px", color: GOLD, textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: "900" }}>Game Log</div>
                  <div style={{ flex: 1, height: "1px", background: GOLD + "44" }} />
                </div>
                <div style={{ background: CARD, borderRadius: "10px", overflow: "hidden", border: "1px solid #2a2a2a" }}>
                  {/* Header row */}
                  <div style={{
                    display: "grid", gridTemplateColumns: "72px 1fr 36px 36px 36px 36px 36px 36px",
                    padding: "9px 12px", background: BLACK, borderBottom: `2px solid ${GOLD}`,
                  }}>
                    {["Date","vs.","AB","H","BB","K","HR"].map(h => (
                      <div key={h} style={{ fontSize: "9px", color: GOLD, textTransform: "uppercase", letterSpacing: "0.12em", textAlign: h === "vs." ? "left" : "center", fontWeight: "900" }}>{h}</div>
                    ))}
                  </div>
                  {sortedGames.filter(g => Object.values(g.batting).some(v => v !== "")).map((g, i) => {
                    const d = new Date(g.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
                    return (
                      <div key={g.id} style={{
                        display: "grid", gridTemplateColumns: "72px 1fr 36px 36px 36px 36px 36px",
                        padding: "9px 12px", borderBottom: "1px solid #222",
                        background: i % 2 === 0 ? "transparent" : "#1a1a1a",
                      }}>
                        <div style={{ fontSize: "12px", color: MUTED }}>{d}</div>
                        <div style={{ fontSize: "12px", color: WHITE }}>{g.home ? "" : "@ "}{g.opponent}</div>
                        {["ab","h","bb","k","hr"].map(k => (
                          <div key={k} style={{
                            fontSize: "12px", textAlign: "center",
                            color: k === "hr" && Number(g.batting[k]) > 0 ? GOLD : WHITE,
                            fontWeight: k === "hr" && Number(g.batting[k]) > 0 ? "900" : "normal",
                          }}>
                            {g.batting[k] !== "" ? g.batting[k] : "—"}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
