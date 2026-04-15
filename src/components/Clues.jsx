import { useState } from 'react'
import { COLORS } from '../lib/puzzleGenerator'

const colorMap = Object.fromEntries(COLORS.map(c => [c.name, c]))

function ColorSwatch({ name }) {
  const color = colorMap[name]
  return (
    <span
      className="w-5 h-5 inline-block rounded-sm shrink-0"
      style={{ backgroundColor: color.bg }}
    />
  )
}

export default function Clues({ equationClues, inequalityClues, freebie }) {
  const [expanded, setExpanded] = useState(true)

  const hasClues = equationClues.length > 0 || inequalityClues.length > 0 || freebie

  if (!hasClues) return null

  return (
    <div className="w-full max-w-[min(100vw-1rem,70vh)]">
      <button
        onClick={() => setExpanded(e => !e)}
        className="flex items-center gap-2 text-zinc-500 text-xs uppercase tracking-wide mb-2 w-full"
      >
        <span>Clues</span>
        <span className="text-zinc-600">{expanded ? '▾' : '▸'}</span>
        <div className="flex-1 h-px bg-zinc-800" />
      </button>

      {expanded && (
        <div className="space-y-2">
          {/* Freebie */}
          {freebie && (
            <div className="flex items-center gap-2 text-zinc-300 text-sm bg-zinc-800/50 rounded-md px-3 py-2">
              <span className="text-zinc-500 text-xs uppercase tracking-wide mr-1">Given:</span>
              <ColorSwatch name={freebie.color} />
              <span className="font-mono">=</span>
              <span className="font-mono font-bold text-white">{freebie.number}</span>
            </div>
          )}

          {/* Equations */}
          {equationClues.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {equationClues.map((eq, i) => (
                <div key={i} className="flex items-center gap-1.5 text-zinc-300 text-sm bg-zinc-800/50 rounded-md px-3 py-2">
                  <ColorSwatch name={eq.colors[0]} />
                  <span className="font-mono">{eq.type === 'add' ? '+' : '×'}</span>
                  <ColorSwatch name={eq.colors[1]} />
                  <span className="font-mono">=</span>
                  <span className="font-mono font-bold text-white">{eq.result}</span>
                </div>
              ))}
            </div>
          )}

          {/* Inequalities */}
          {inequalityClues.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {inequalityClues.map((ineq, i) => (
                <div key={i} className="flex items-center gap-1.5 text-zinc-300 text-sm bg-zinc-800/50 rounded-md px-3 py-2">
                  <ColorSwatch name={ineq.greater} />
                  <span className="font-mono">{'>'}</span>
                  <ColorSwatch name={ineq.lesser} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
