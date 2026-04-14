import { useState, useCallback } from 'react'

function createEmptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(false))
}

export default function Grid({ rows, cols }) {
  const [cells, setCells] = useState(() => createEmptyGrid(rows, cols))

  const toggle = useCallback((r, c) => {
    setCells(prev => prev.map((row, ri) =>
      ri === r ? row.map((val, ci) => (ci === c ? !val : val)) : row
    ))
  }, [])

  return (
    <div
      className="grid w-full max-w-[min(100vw-2rem,100vh-2rem)] aspect-square gap-1"
      style={{
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {cells.map((row, ri) =>
        row.map((on, ci) => (
          <button
            key={`${ri}-${ci}`}
            className={`rounded-sm transition-colors duration-100 ${
              on ? 'bg-emerald-400' : 'bg-zinc-800'
            }`}
            onClick={() => toggle(ri, ci)}
          />
        ))
      )}
    </div>
  )
}
