import { useState, useCallback, useEffect } from 'react';

const MODES = {
  easy: { size: 4, numbers: 6, label: 'Easy', color: '#10b981' },
  medium: { size: 5, numbers: 10, label: 'Medium', color: '#f59e0b' },
  hard: { size: 6, numbers: 15, label: 'Hard', color: '#ef4444' },
};

function generatePuzzle(size, numCount) {
  const total = size * size;
  const blockedCount = Math.floor(total * 0.2);
  const blocked = new Set();
  while (blocked.size < blockedCount) {
    blocked.add(Math.floor(Math.random() * total));
  }

  const cells = Array(total).fill(null).map((_, i) => ({
    index: i,
    row: Math.floor(i / size),
    col: i % size,
    blocked: blocked.has(i),
    number: null,
    inPath: false,
  }));

  const numberPositions = [];
  const available = cells.filter((c) => !c.blocked).map((c) => c.index);
  for (let i = 0; i < numCount && available.length > 0; i++) {
    const idx = Math.floor(Math.random() * available.length);
    const cellIdx = available.splice(idx, 1)[0];
    cells[cellIdx].number = i + 1;
    numberPositions.push(cellIdx);
  }

  return { cells, size, numCount, numberPositions };
}

function getAdjacent(index, size) {
  const row = Math.floor(index / size);
  const col = index % size;
  const adj = [];
  if (row > 0) adj.push(index - size);
  if (row < size - 1) adj.push(index + size);
  if (col > 0) adj.push(index - 1);
  if (col < size - 1) adj.push(index + 1);
  return adj;
}

function hasPath(cells, size, numCount) {
  const numbered = cells.filter((c) => c.number !== null).sort((a, b) => a.number - b.number);
  if (numbered.length < numCount) return false;

  function dfs(pos, targetNum, visited) {
    if (targetNum > numCount) return true;
    const cell = cells[pos];
    if (cell.blocked) return false;
    if (cell.number !== null && cell.number !== targetNum) return false;

    if (cell.number === targetNum) {
      if (targetNum === numCount) return true;
      const next = cells.find((c) => c.number === targetNum + 1);
      if (!next) return false;
      return dfs(next.index, targetNum + 1, new Set());
    }

    for (const adj of getAdjacent(pos, size)) {
      if (!visited.has(adj)) {
        visited.add(adj);
        if (dfs(adj, targetNum, visited)) return true;
        visited.delete(adj);
      }
    }
    return false;
  }

  const start = cells.find((c) => c.number === 1);
  if (!start) return false;
  return dfs(start.index, 1, new Set([start.index]));
}

function generateValidPuzzle(size, numCount, attempts = 50) {
  for (let i = 0; i < attempts; i++) {
    const puzzle = generatePuzzle(size, numCount);
    if (hasPath(puzzle.cells, size, numCount)) return puzzle;
  }
  return generatePuzzle(size, numCount);
}

export default function ConnectGame() {
  const [mode, setMode] = useState('easy');
  const [puzzle, setPuzzle] = useState(null);
  const [path, setPath] = useState([]);
  const [currentTarget, setCurrentTarget] = useState(1);
  const [won, setWon] = useState(false);
  const [moves, setMoves] = useState(0);
  const [timer, setTimer] = useState(0);
  const [playing, setPlaying] = useState(false);

  const initGame = useCallback((m) => {
    const config = MODES[m];
    const p = generateValidPuzzle(config.size, config.numbers);
    setPuzzle(p);
    setPath([]);
    setCurrentTarget(1);
    setWon(false);
    setMoves(0);
    setTimer(0);
    setPlaying(true);
  }, []);

  useEffect(() => {
    initGame('easy');
  }, [initGame]);

  useEffect(() => {
    if (!playing || won) return;
    const interval = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [playing, won]);

  const handleCellClick = (index) => {
    if (!puzzle || won) return;
    const cell = puzzle.cells[index];
    if (cell.blocked) return;

    if (path.length > 0) {
      const lastIdx = path[path.length - 1];
      const adj = getAdjacent(lastIdx, puzzle.size);
      if (!adj.includes(index)) return;
      if (path.includes(index)) return;
    } else {
      if (cell.number !== 1) return;
    }

    const newPath = [...path, index];
    setPath(newPath);
    setMoves((m) => m + 1);

    if (cell.number === currentTarget) {
      const next = currentTarget + 1;
      setCurrentTarget(next);
      if (next > puzzle.numCount) {
        setWon(true);
        setPlaying(false);
      }
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  if (!puzzle) return null;

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3>🎮 Zip Connect — Number Path Puzzle</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Connect numbers 1 through {MODES[mode].numbers} in order by drawing a path through adjacent cells.
          Just like LinkedIn's Zip game! Take a break and refresh your mind.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {Object.entries(MODES).map(([key, cfg]) => (
          <button
            key={key}
            className={`btn ${mode === key ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '0.5rem 1.25rem' }}
            onClick={() => { setMode(key); initGame(key); }}
          >
            {cfg.label} ({cfg.size}×{cfg.size})
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          <span>⏱️ {formatTime(timer)}</span>
          <span>🎯 Target: {currentTarget}/{puzzle.numCount}</span>
          <span>👆 Moves: {moves}</span>
        </div>
      </div>

      {won && (
        <div className="card" style={{ textAlign: 'center', marginBottom: '1rem', borderColor: 'var(--success)', background: 'rgba(16,185,129,0.1)' }}>
          <h2>🎉 You did it!</h2>
          <p>Completed in {formatTime(timer)} with {moves} moves. Great job!</p>
          <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => initGame(mode)}>
            Play Again
          </button>
        </div>
      )}

      <div
        className="game-board"
        style={{
          gridTemplateColumns: `repeat(${puzzle.size}, 1fr)`,
          maxWidth: puzzle.size * 56,
        }}
      >
        {puzzle.cells.map((cell) => {
          const inPath = path.includes(cell.index);
          const isCurrent = path.length > 0 && path[path.length - 1] === cell.index;
          return (
            <div
              key={cell.index}
              className={`game-cell ${cell.blocked ? 'blocked' : ''} ${inPath ? 'path' : ''} ${isCurrent ? 'current' : ''} ${cell.number && inPath ? 'filled' : ''}`}
              onClick={() => handleCellClick(cell.index)}
            >
              {cell.blocked ? '' : cell.number || ''}
            </div>
          );
        })}
      </div>

      <div style={{ textAlign: 'center', marginTop: '1rem' }}>
        <button className="btn btn-outline" onClick={() => initGame(mode)}>
          🔄 New Puzzle
        </button>
      </div>
    </div>
  );
}
