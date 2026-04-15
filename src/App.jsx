import { useState, useCallback, useEffect, useRef } from 'react'
import Grid from './components/Grid'
import Clues from './components/Clues'
import MappingPanel from './components/MappingPanel'
import { generatePuzzle, checkSolution, COLORS, DIFFICULTIES } from './lib/puzzleGenerator'

function createEmptyMapping(freebie) {
  const m = {}
  for (const c of COLORS) {
    m[c.name] = freebie && c.name === freebie.color ? freebie.number : null
  }
  return m
}

export default function App() {
  const [difficulty, setDifficulty] = useState('medium')
  const [puzzle, setPuzzle] = useState(null)
  const [playerMapping, setPlayerMapping] = useState({})
  const [notes, setNotes] = useState({}) // { colorName: Set<number> }
  const [undoStack, setUndoStack] = useState([])
  const [result, setResult] = useState(null) // { solved, correct } | 'incomplete' | null
  const [notesMode, setNotesMode] = useState(false)
  const [selectedColor, setSelectedColor] = useState(null)
  const [paused, setPaused] = useState(false)

  // Timer state
  const [elapsed, setElapsed] = useState(0)
  const startTimeRef = useRef(null)
  const pausedAtRef = useRef(0)

  // Generate puzzle on mount
  useEffect(() => { newGame(difficulty) }, [])

  // Timer tick
  useEffect(() => {
    if (!startTimeRef.current || paused || (result && result.solved)) return
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [paused, result])

  function newGame(diff) {
    const p = generatePuzzle(diff)
    setPuzzle(p)
    setPlayerMapping(createEmptyMapping(p.clues.freebie))
    setNotes({})
    setUndoStack([])
    setResult(null)
    setNotesMode(false)
    setSelectedColor(null)
    setPaused(false)
    startTimeRef.current = Date.now()
    pausedAtRef.current = 0
    setElapsed(0)
  }

  function togglePause() {
    if (result && result.solved) return
    if (paused) {
      // Resume — shift start time forward by the pause duration
      const pauseDuration = Date.now() - pausedAtRef.current
      startTimeRef.current += pauseDuration
      setPaused(false)
    } else {
      pausedAtRef.current = Date.now()
      setPaused(true)
    }
  }

  const handleAssign = useCallback((color, number) => {
    setPlayerMapping(prev => {
      setUndoStack(stack => [...stack, { mapping: { ...prev } }])
      const next = { ...prev }
      if (number !== null) {
        for (const key of Object.keys(next)) {
          if (next[key] === number) next[key] = null
        }
      }
      next[color] = number
      return next
    })
    setResult(null)
  }, [])

  const handleUndo = useCallback(() => {
    setUndoStack(stack => {
      if (stack.length === 0) return stack
      const prev = stack[stack.length - 1]
      setPlayerMapping(prev.mapping)
      setResult(null)
      return stack.slice(0, -1)
    })
  }, [])

  const handleToggleNote = useCallback((color, number) => {
    setNotes(prev => {
      const colorSet = new Set(prev[color] || [])
      if (colorSet.has(number)) {
        colorSet.delete(number)
      } else {
        colorSet.add(number)
      }
      return { ...prev, [color]: colorSet }
    })
  }, [])

  function handleCheck() {
    if (!puzzle) return
    const allAssigned = COLORS.every(c => playerMapping[c.name] !== null)
    if (!allAssigned) {
      setResult('incomplete')
      return
    }
    setResult(checkSolution(playerMapping, puzzle.mapping))
  }

  function handleDifficultyChange(diff) {
    setDifficulty(diff)
    newGame(diff)
  }

  function formatTime(s) {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  if (!puzzle) return null

  const { grid, clues } = puzzle

  return (
    <div className="min-h-full flex flex-col items-center px-2 py-3 gap-3 overflow-y-auto">
      {/* Header */}
      <div className="w-full max-w-[min(100vw-1rem,70vh)] flex items-center justify-between">
        <h1 className="text-zinc-200 text-base font-semibold tracking-tight">Color Cipher</h1>
        <div className="flex items-center gap-2">
          {/* Timer — tap to pause */}
          <button
            onClick={togglePause}
            className={`text-sm font-mono px-1.5 py-0.5 rounded transition-colors ${
              paused
                ? 'text-amber-400 bg-amber-500/10'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
            title={paused ? 'Resume' : 'Pause'}
          >
            {paused ? '▶' : ''} {formatTime(elapsed)}
          </button>

          {/* Undo */}
          <button
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="text-xs text-zinc-400 hover:text-zinc-200 border border-zinc-700 rounded px-2 py-1 transition-colors disabled:opacity-30 disabled:cursor-default"
            title="Undo"
          >
            ↩
          </button>

          {/* New game */}
          <button
            onClick={() => newGame(difficulty)}
            className="text-xs text-zinc-400 hover:text-zinc-200 border border-zinc-700 rounded px-2 py-1 transition-colors"
          >
            New
          </button>
        </div>
      </div>

      {/* Difficulty selector */}
      <div className="w-full max-w-[min(100vw-1rem,70vh)] flex gap-1">
        {Object.keys(DIFFICULTIES).map(d => (
          <button
            key={d}
            onClick={() => handleDifficultyChange(d)}
            className={`flex-1 text-xs py-1 rounded transition-colors capitalize ${
              difficulty === d
                ? 'bg-zinc-700 text-zinc-200 font-medium'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Grid */}
      <Grid
        grid={grid}
        playerMapping={playerMapping}
        sumClues={clues.sumClues}
        highlightColor={selectedColor}
        paused={paused}
      />

      {/* Clues */}
      <Clues
        equationClues={clues.equationClues}
        inequalityClues={clues.inequalityClues}
        freebie={clues.freebie}
      />

      {/* Mapping Panel */}
      <MappingPanel
        playerMapping={playerMapping}
        notes={notes}
        onAssign={handleAssign}
        onToggleNote={handleToggleNote}
        freebie={clues.freebie}
        notesMode={notesMode}
        onToggleNotesMode={() => setNotesMode(m => !m)}
        selectedColor={selectedColor}
        onSelectColor={setSelectedColor}
      />

      {/* Check / Result */}
      <div className="w-full max-w-[min(100vw-1rem,70vh)] flex flex-col items-center gap-2 pb-4">
        <button
          onClick={handleCheck}
          disabled={result && result.solved}
          className="w-full py-2.5 rounded-md font-semibold text-sm transition-colors bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 disabled:cursor-default"
        >
          {result && result.solved ? 'Solved!' : 'Check Solution'}
        </button>

        {result === 'incomplete' && (
          <p className="text-zinc-500 text-sm">Assign all 9 numbers first.</p>
        )}
        {result && result.solved === false && (
          <p className="text-red-400 text-sm">{result.correct} of 9 correct — keep going.</p>
        )}
        {result && result.solved && (
          <p className="text-emerald-400 text-sm">
            Solved in {formatTime(elapsed)}!
          </p>
        )}
      </div>
    </div>
  )
}
