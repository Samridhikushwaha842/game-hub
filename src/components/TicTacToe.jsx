import { useState, useEffect } from "react";
// import useLocalStorage from "../hooks/useLocalStorage";

const TOTAL_ROUNDS = 5;

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function getWinner(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line: [a, b, c] };
    }
  }
  return null;
}

// Agar kisi line me mark ke 2 hain aur 1 khali, to wo khali index return karo
function findMove(board, mark) {
  for (const line of LINES) {
    const marks = line.map((i) => board[i]);
    if (marks.filter((m) => m === mark).length === 2 && marks.includes(null)) {
      return line[marks.indexOf(null)];
    }
  }
  return null;
}

function computerMove(board) {
  let move = findMove(board, "O"); // pehle khud jeetne ki koshish
  if (move !== null) return move;
  move = findMove(board, "X"); // phir user ko block karo
  if (move !== null) return move;
  if (board[4] === null) return 4; // center lo
  const empty = board.map((v, i) => (v === null ? i : null)).filter((v) => v !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [vsComputer, setVsComputer] = useState(true);
  // const [scores, setScores] = useLocalStorage("ttt-scores", { X: 0, O: 0, draw: 0 });
  const [history, setHistory] = useState([]); // har round ka result: "X" | "O" | "draw"

  const result = getWinner(board);
  const isDraw = !result && board.every(Boolean);
  const gameOver = Boolean(result) || isDraw;

  const sessionOver = history.length >= TOTAL_ROUNDS;
  const currentRound = gameOver ? history.length : history.length + 1;

  const xWins = history.filter((r) => r === "X").length;
  const oWins = history.filter((r) => r === "O").length;
  const draws = history.filter((r) => r === "draw").length;

  const addResult = (r) => {
    setHistory((h) => (h.length >= TOTAL_ROUNDS ? h : [...h, r]));
  };

  const applyMove = (i, mark) => {
    if (board[i] || gameOver || sessionOver) return;
    const next = [...board];
    next[i] = mark;
    setBoard(next);
    setXIsNext(mark === "O");

    const w = getWinner(next);
    // if (w) setScores((s) => ({ ...s, [w.player]: s[w.player] + 1 }));
    // else if (next.every(Boolean)) setScores((s) => ({ ...s, draw: s.draw + 1 }));
    if (w) addResult(w.player);
    else if (next.every(Boolean)) addResult("draw");
  };

  const handleClick = (i) => {
    if (vsComputer && !xIsNext) return; // computer ki baari me click block
    applyMove(i, xIsNext ? "X" : "O");
  };

  // Computer ki chaal
  useEffect(() => {
    // if (!vsComputer || xIsNext || gameOver) return;
    if (!vsComputer || xIsNext || gameOver || sessionOver) return;
    const t = setTimeout(() => applyMove(computerMove(board), "O"), 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vsComputer, xIsNext, gameOver, sessionOver, board]);

  const resetBoard = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
  };

  // Naya session: board + history dono reset
  const startNewSession = () => {
    resetBoard();
    setHistory([]);
  };

  const toggleMode = () => {
    setVsComputer((v) => !v);
    // resetBoard();
    startNewSession(); // mode badalne par session bhi naya
  };

  let status;
  if (result) status = `🎉 ${result.player} jeet gaya!`;
  else if (isDraw) status = "🤝 Draw!";
  else status = `Turn: ${xIsNext ? "X" : "O"}`;

  // History ke labels
  const resultLabel = (r) => {
    if (r === "draw") return "Draw 🤝";
    if (vsComputer) return r === "X" ? "Win 🏆" : "Loss ❌";
    return `${r} won`;
  };

  const resultClass = (r) => {
    if (!r) return "pending";
    if (r === "draw") return "draw";
    if (vsComputer) return r === "X" ? "win" : "loss";
    return r === "X" ? "x-win" : "o-win";
  };

  // Session ka final message
  let sessionMsg;
  if (xWins > oWins) {
    sessionMsg = vsComputer ? "🎉 Tumne session jeet liya!" : "🏆 X ne session jeet liya!";
  } else if (oWins > xWins) {
    sessionMsg = vsComputer ? "💻 Computer ne session jeet liya." : "🏆 O ne session jeet liya!";
  } else {
    sessionMsg = "🤝 Session tie raha!";
  }

  return (
    <div className="game">
      <div className="row">
        <button className="btn small" onClick={toggleMode}>
          Mode: {vsComputer ? "vs Computer" : "vs Friend"}
        </button>
      </div>

      <div className="round-badge">
        Round {currentRound} / {TOTAL_ROUNDS}
      </div>

      {/* <div className="scoreboard">
        <div>X: <strong>{scores.X}</strong></div>
        <div>Draw: <strong>{scores.draw}</strong></div>
        <div>O: <strong>{scores.O}</strong></div>
      </div> */}
      <div className="scoreboard">
        <div>{vsComputer ? "You (X)" : "X"}: <strong>{xWins}</strong></div>
        <div>Draw: <strong>{draws}</strong></div>
        <div>{vsComputer ? "Computer (O)" : "O"}: <strong>{oWins}</strong></div>
      </div>

      <h2 className="status">{status}</h2>

      <div className="ttt-board">
        {board.map((cell, i) => (
          <button
            key={i}
            className={`ttt-cell ${cell ? cell.toLowerCase() : ""} ${
              result && result.line.includes(i) ? "win" : ""
            }`}
            onClick={() => handleClick(i)}
          >
            {cell}
          </button>
        ))}
      </div>

      <div className="row">
        {/* <button className="btn" onClick={resetBoard}>New Game</button> */}
        {sessionOver ? (
          <button className="btn" onClick={startNewSession}>Start New Session</button>
        ) : gameOver ? (
          <button className="btn" onClick={resetBoard}>Next Round ▶</button>
        ) : (
          <button className="btn" onClick={resetBoard}>Restart Round</button>
        )}
        {/* <button
          className="btn ghost"
          onClick={() => setScores({ X: 0, O: 0, draw: 0 })}
        >
          Reset Scores
        </button> */}
        {!sessionOver && (
          <button className="btn ghost" onClick={startNewSession}>New Session</button>
        )}
      </div>

      {/* Round-wise history */}
      <div className="history">
        <h3>Round History</h3>
        <ul className="history-list">
          {Array.from({ length: TOTAL_ROUNDS }, (_, i) => {
            const r = history[i];
            return (
              <li key={i} className={`history-item ${resultClass(r)}`}>
                <span>Round {i + 1}</span>
                <span>{r ? resultLabel(r) : "—"}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 5 rounds ke baad summary */}
      {sessionOver && (
        <div className="session-summary">
          <h3>Session Complete</h3>
          <p className="session-result">{sessionMsg}</p>
          <p>
            {vsComputer
              ? `Wins: ${xWins} · Losses: ${oWins} · Draws: ${draws}`
              : `X: ${xWins} · O: ${oWins} · Draws: ${draws}`}
          </p>
        </div>
      )}
    </div>
  );
}