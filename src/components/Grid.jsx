import { COLORS } from '../lib/puzzleGenerator'

const colorMap = Object.fromEntries(COLORS.map(c => [c.name, c]))

export default function Grid({ grid, playerMapping, sumClues, highlightColor, paused }) {
  const size = grid.length

  const numberForColor = {}
  for (const c of COLORS) {
    numberForColor[c.name] = playerMapping[c.name] ?? null
  }

  return (
    <div className="w-full max-w-[min(100vw-1rem,70vh)] relative">
      {/* Pause overlay */}
      {paused && (
        <div className="absolute inset-0 z-10 bg-zinc-900/90 rounded-md flex items-center justify-center">
          <span className="text-zinc-500 text-sm font-medium">Paused</span>
        </div>
      )}

      {/* Column sum labels on top */}
      <div
        className="grid mb-1"
        style={{ gridTemplateColumns: `1.4rem repeat(${size}, 1fr) 1.4rem` }}
      >
        <div />
        {Array.from({ length: size }, (_, c) => (
          <div key={c} className="text-center text-xs text-zinc-400 font-mono leading-tight">
            {sumClues.cols[c] ?? ''}
          </div>
        ))}
        <div />
      </div>

      {/* Grid rows with row sum labels */}
      <div
        className="grid gap-[3px]"
        style={{
          gridTemplateColumns: `1.4rem repeat(${size}, 1fr) 1.4rem`,
          gridTemplateRows: `repeat(${size}, 1fr)`,
        }}
      >
        {grid.map((row, ri) => (
          <div key={ri} className="contents">
            {/* Left row sum */}
            <div className="flex items-center justify-center text-xs text-zinc-400 font-mono">
              {sumClues.rows[ri] ?? ''}
            </div>

            {/* Cells */}
            {row.map((colorName, ci) => {
              const color = colorMap[colorName]
              const num = numberForColor[colorName]
              const highlighted = highlightColor === colorName
              const dimmed = highlightColor && highlightColor !== colorName

              return (
                <div
                  key={ci}
                  className="aspect-square rounded-sm flex items-center justify-center relative transition-all duration-150"
                  style={{
                    backgroundColor: color.bg,
                    opacity: dimmed ? 0.3 : 1,
                    boxShadow: highlighted ? '0 0 0 2px rgba(255,255,255,0.6)' : 'none',
                  }}
                >
                  {num !== null && (
                    <span className="flex items-center justify-center w-[70%] h-[70%] rounded-sm bg-black/40 text-white text-xs font-bold select-none leading-none">
                      {num}
                    </span>
                  )}
                </div>
              )
            })}

            {/* Right row sum */}
            <div className="flex items-center justify-center text-xs text-zinc-400 font-mono">
              {sumClues.rows[ri] ?? ''}
            </div>
          </div>
        ))}
      </div>

      {/* Column sum labels on bottom */}
      <div
        className="grid mt-1"
        style={{ gridTemplateColumns: `1.4rem repeat(${size}, 1fr) 1.4rem` }}
      >
        <div />
        {Array.from({ length: size }, (_, c) => (
          <div key={c} className="text-center text-xs text-zinc-400 font-mono leading-tight">
            {sumClues.cols[c] ?? ''}
          </div>
        ))}
        <div />
      </div>
    </div>
  )
}
