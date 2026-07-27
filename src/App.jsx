import { useMemo, useState, useEffect } from 'react';

const initialBoard = () => Array(9).fill(null);

function calculateWinner(board) {
  const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of winningLines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  return null;
}

function App() {
  const [board, setBoard] = useState(initialBoard);
  const [isXTurn, setIsXTurn] = useState(true);
  const [mode, setMode] = useState('two'); // 'two' | 'one' (one = human vs machine)
  const [humanPlayer, setHumanPlayer] = useState('X'); // 'X' or 'O'
  const [difficulty, setDifficulty] = useState('hard'); // 'easy' | 'medium' | 'hard'
  const [score, setScore] = useState({ X: 0, O: 0, draws: 0 });
  const aiPlayer = mode === 'one' ? (humanPlayer === 'X' ? 'O' : 'X') : null;

  const winner = useMemo(() => calculateWinner(board), [board]);
  const isDraw = !winner && board.every(Boolean);
  const status = winner
    ? `Winner: ${winner}`
    : isDraw
      ? 'It is a draw!'
      : `Next player: ${isXTurn ? 'X' : 'O'}`;

  const handleClick = (index) => {
    if (board[index] || winner) {
      return;
    }
    // In single-player mode only allow the human to play on their side
    if (mode === 'one') {
      const humanIsX = humanPlayer === 'X';
      if ((isXTurn && !humanIsX) || (!isXTurn && humanIsX)) return;
    }
    const nextBoard = [...board];
    nextBoard[index] = isXTurn ? 'X' : 'O';
    const nextWinner = calculateWinner(nextBoard);

    setBoard(nextBoard);
    setIsXTurn((current) => !current);

    if (nextWinner) {
      setScore((current) => ({
        ...current,
        [nextWinner]: current[nextWinner] + 1,
      }));
    } else if (nextBoard.every(Boolean)) {
      setScore((current) => ({
        ...current,
        draws: current.draws + 1,
      }));
    }
  };

  const resetGame = () => {
    setBoard(initialBoard());
    setIsXTurn(true);
  };

  const resetScore = () => {
    setScore({ X: 0, O: 0, draws: 0 });
  };

  // AI move (minimax) for single-player mode
  useEffect(() => {
    if (mode !== 'one') return;
    if (winner) return;

    const aiIsX = aiPlayer === 'X';
    if (isXTurn !== aiIsX) return; // not AI's turn

    function minimax(boardState, player) {
      const win = calculateWinner(boardState);
      if (win) {
        if (win === aiPlayer) return { score: 1 };
        if (win === humanPlayer) return { score: -1 };
      }
      if (boardState.every(Boolean)) return { score: 0 };

      const avail = boardState.map((v, i) => (v === null ? i : null)).filter(i => i !== null);
      const moves = [];

      for (const idx of avail) {
        const newBoard = [...boardState];
        newBoard[idx] = player;
        const result = minimax(newBoard, player === 'X' ? 'O' : 'X');
        moves.push({ idx, score: result.score });
      }

      if (player === aiPlayer) {
        let best = moves[0];
        for (const m of moves) if (m.score > best.score) best = m;
        return best;
      } else {
        let best = moves[0];
        for (const m of moves) if (m.score < best.score) best = m;
        return best;
      }
    }
    // choose move based on difficulty
    const emptyIndices = board.map((v, i) => (v === null ? i : null)).filter(i => i !== null);
    if (emptyIndices.length === 0) return;

    let chosenIndex = null;

    if (difficulty === 'easy') {
      chosenIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    } else if (difficulty === 'medium') {
      // 50% chance optimal, 50% random
      if (Math.random() < 0.5) {
        const best = minimax(board, aiPlayer);
        chosenIndex = best && typeof best.idx === 'number' ? best.idx : emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      } else {
        chosenIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      }
    } else {
      const best = minimax(board, aiPlayer);
      chosenIndex = best && typeof best.idx === 'number' ? best.idx : emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    }

    const t = setTimeout(() => {
      const nextBoard = [...board];
      nextBoard[chosenIndex] = aiPlayer;
      const nextWinner = calculateWinner(nextBoard);

      setBoard(nextBoard);
      setIsXTurn((c) => !c);

      if (nextWinner) {
        setScore((current) => ({
          ...current,
          [nextWinner]: current[nextWinner] + 1,
        }));
      } else if (nextBoard.every(Boolean)) {
        setScore((current) => ({
          ...current,
          draws: current.draws + 1,
        }));
      }
    }, 200);

    return () => clearTimeout(t);
  }, [board, isXTurn, mode, winner, humanPlayer, aiPlayer]);

  return (
    <main className="app-shell">
      <section className="game-card">
        <h1>Tic-Tac-Toe</h1>
        <p className="subtitle">Play a quick round of the classic game.</p>

        <div className="mode-select" style={{marginBottom:12}}>
          <button
            className={mode === 'two' ? 'primary' : 'secondary'}
            onClick={() => { setMode('two'); resetGame(); }}
          >
            Two players
          </button>
          <button
            className={mode === 'one' ? 'primary' : 'secondary'}
            onClick={() => { setMode('one'); resetGame(); }}
            style={{marginLeft:8}}
          >
            One player (vs Machine)
          </button>
        </div>

        {mode === 'one' && (
          <div style={{marginBottom:12}}>
            <span style={{marginRight:8}}>Play as:</span>
            <button
              className={humanPlayer === 'X' ? 'primary' : 'secondary'}
              onClick={() => { setHumanPlayer('X'); resetGame(); }}
            >
              X
            </button>
            <button
              className={humanPlayer === 'O' ? 'primary' : 'secondary'}
              onClick={() => { setHumanPlayer('O'); resetGame(); }}
              style={{marginLeft:8}}
            >
              O
            </button>

            <div style={{display:'inline-block', marginLeft:16}}>
              <span style={{marginRight:8}}>Difficulty:</span>
              <button
                className={difficulty === 'easy' ? 'secondary' : 'secondary'}
                onClick={() => { setDifficulty('easy'); resetGame(); }}
              >
                Easy
              </button>
              <button
                className={difficulty === 'medium' ? 'primary' : 'secondary'}
                onClick={() => { setDifficulty('medium'); resetGame(); }}
                style={{marginLeft:8}}
              >
                Medium
              </button>
              <button
                className={difficulty === 'hard' ? 'primary' : 'secondary'}
                onClick={() => { setDifficulty('hard'); resetGame(); }}
                style={{marginLeft:8}}
              >
                Hard
              </button>
            </div>
          </div>
        )}

        <div className="status-bar">{status}</div>

        <div className="board" role="grid" aria-label="tic tac toe board">
          {board.map((cell, index) => (
            <button
              key={index}
              className="cell"
              onClick={() => handleClick(index)}
              disabled={Boolean(cell) || Boolean(winner) || (mode === 'one' && (isXTurn !== (humanPlayer === 'X')))}
            >
              {cell}
            </button>
          ))}
        </div>

        <div className="actions">
          <button className="primary" onClick={resetGame}>New round</button>
          <button className="secondary" onClick={resetScore}>Reset score</button>
        </div>

        <div className="scoreboard" aria-label="scoreboard">
          <div>
            <span className="label">X</span>
            <strong>{score.X}</strong>
          </div>
          <div>
            <span className="label">O</span>
            <strong>{score.O}</strong>
          </div>
          <div>
            <span className="label">Draws</span>
            <strong>{score.draws}</strong>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
