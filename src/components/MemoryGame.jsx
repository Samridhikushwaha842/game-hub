import { useState, useEffect } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

// const EMOJIS = ["🚀", "🎮", "🍕", "🐱", "🌈", "⚡", "🎧", "🔥"];
const EMOJIS = ["🚀", "🎮", "🍕", "🐱", "🌈", "⚡", "🎧", "🔥", "🎲", "🌟", "🍩", "🦊"];

// Levels: pairs = kitne jode, cols = grid ke columns
const LEVELS = {
  easy: { label: "Easy", pairs: 6, cols: 4 },
  medium: { label: "Medium", pairs: 8, cols: 4 },
  hard: { label: "Hard", pairs: 12, cols: 6 },
};

// function makeDeck() {
//   const deck = [...EMOJIS, ...EMOJIS].map((emoji, i) => ({ id: i, emoji }));
function makeDeck(pairs) {
  const chosen = EMOJIS.slice(0, pairs);
  const deck = [...chosen, ...chosen].map((emoji, i) => ({ id: i, emoji }));
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function MemoryGame() {
  const [level, setLevel] = useState("easy");
  // const [cards, setCards] = useState(makeDeck);
  const [cards, setCards] = useState(() => makeDeck(LEVELS.easy.pairs));
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  // const [best, setBest] = useLocalStorage("memory-best", null);
  const [best, setBest] = useLocalStorage("memory-best-levels", {
    easy: null,
    medium: null,
    hard: null,
  });

  const won = matched.length === cards.length;

  useEffect(() => {
    // if (won) setBest((b) => (b === null || moves < b ? moves : b));
    if (won) {
      setBest((b) => ({
        ...b,
        [level]: b[level] === null || b[level] === undefined || moves < b[level] ? moves : b[level],
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  const handleFlip = (id) => {
    if (flipped.length === 2 || flipped.includes(id) || matched.includes(id)) return;

    const nextFlipped = [...flipped, id];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped.map((fid) => cards.find((c) => c.id === fid));
      if (a.emoji === b.emoji) {
        setMatched((m) => [...m, a.id, b.id]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 700);
      }
    }
  };

  const restart = () => {
    // setCards(makeDeck());
    setCards(makeDeck(LEVELS[level].pairs));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  // Level badalne par naya deck aur game reset
  const changeLevel = (key) => {
    setLevel(key);
    setCards(makeDeck(LEVELS[key].pairs));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  return (
    <div className="game">
      <div className="row">
        {Object.entries(LEVELS).map(([key, l]) => (
          <button
            key={key}
            className="btn small"
            style={level === key ? { background: "#6366f1" } : undefined}
            onClick={() => changeLevel(key)}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="scoreboard">
        <div>Moves: <strong>{moves}</strong></div>
        {/* <div>Best: <strong>{best ?? "-"}</strong></div> */}
        <div>Best: <strong>{best[level] ?? "-"}</strong></div>
      </div>

      {won && <h2 className="status">🎉 Jeet gaye! {moves} moves me.</h2>}

      <div
        className="memory-grid"
        style={{ gridTemplateColumns: `repeat(${LEVELS[level].cols}, 1fr)` }}
      >
        {cards.map((card) => {
          const isOpen = flipped.includes(card.id) || matched.includes(card.id);
          return (
            <button
              key={card.id}
              className={`memory-card ${isOpen ? "open" : ""} ${
                matched.includes(card.id) ? "matched" : ""
              }`}
              style={{ fontSize: level === "hard" ? "1.3rem" : undefined }}
              onClick={() => handleFlip(card.id)}
            >
              {isOpen ? card.emoji : "?"}
            </button>
          );
        })}
      </div>

      <div className="row">
        <button className="btn" onClick={restart}>Restart</button>
      </div>
    </div>
  );
}