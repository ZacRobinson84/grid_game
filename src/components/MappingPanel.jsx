import { COLORS } from '../lib/puzzleGenerator'

const colorMap = Object.fromEntries(COLORS.map(c => [c.name, c]))

export default function MappingPanel({
  playerMapping,
  notes,
  onAssign,
  onToggleNote,
  freebie,
  notesMode,
  onToggleNotesMode,
  selectedColor,
  onSelectColor,
}) {
  const usedNumbers = new Set(Object.values(playerMapping).filter(v => v !== null))

  return (
    <div className="w-full max-w-[min(100vw-1rem,70vh)] space-y-2">
      {/* Mode toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleNotesMode}
          className={`text-xs px-2 py-1 rounded border transition-colors ${
            notesMode
              ? 'border-amber-500/60 text-amber-400 bg-amber-500/10'
              : 'border-zinc-700 text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {notesMode ? 'Notes ON' : 'Notes'}
        </button>
        <span className="text-zinc-600 text-xs">
          {notesMode ? 'Tap a color, then tap numbers to toggle candidates' : 'Tap a color to highlight it on the grid'}
        </span>
      </div>

      {/* Color swatches row */}
      <div className="grid grid-cols-9 gap-1">
        {COLORS.map(c => {
          const isGiven = freebie && freebie.color === c.name
          const assigned = playerMapping[c.name]
          const isSelected = selectedColor === c.name
          const colorNotes = notes[c.name] || new Set()

          return (
            <div key={c.name} className="flex flex-col items-center gap-1">
              {/* Color swatch — tappable */}
              <button
                onClick={() => onSelectColor(isSelected ? null : c.name)}
                className={`w-full aspect-square rounded-sm relative transition-all ${
                  isSelected ? 'ring-2 ring-white/70 scale-110' : ''
                } ${isGiven ? 'ring-2 ring-white/30' : ''}`}
                style={{ backgroundColor: c.bg }}
              >
                {/* Notes display — small candidate numbers */}
                {!assigned && colorNotes.size > 0 && (
                  <span className="absolute inset-0 flex flex-wrap items-start justify-start p-px leading-none">
                    {[1,2,3,4,5,6,7,8,9].filter(n => colorNotes.has(n)).map(n => (
                      <span key={n} className="text-[7px] font-mono text-white/70 w-1/3 text-center">
                        {n}
                      </span>
                    ))}
                  </span>
                )}
              </button>

              {/* Number selector */}
              {isGiven ? (
                <div className="w-full text-center text-xs font-mono font-bold text-white bg-zinc-700 rounded-sm py-0.5">
                  {freebie.number}
                </div>
              ) : (
                <select
                  value={assigned ?? ''}
                  onChange={(e) => {
                    const val = e.target.value === '' ? null : parseInt(e.target.value)
                    onAssign(c.name, val)
                  }}
                  className={`w-full text-center text-xs font-mono rounded-sm py-0.5 border focus:outline-none appearance-none cursor-pointer ${
                    assigned !== null
                      ? 'bg-zinc-700 text-white border-zinc-600 font-bold'
                      : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  }`}
                >
                  <option value="">–</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                    <option
                      key={n}
                      value={n}
                      disabled={usedNumbers.has(n) && assigned !== n}
                    >
                      {n}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )
        })}
      </div>

      {/* Notes number pad — visible when notes mode is on and a color is selected */}
      {notesMode && selectedColor && !(freebie && freebie.color === selectedColor) && (
        <div className="grid grid-cols-9 gap-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => {
            const active = (notes[selectedColor] || new Set()).has(n)
            return (
              <button
                key={n}
                onClick={() => onToggleNote(selectedColor, n)}
                className={`py-1.5 rounded text-xs font-mono font-bold transition-colors ${
                  active
                    ? 'bg-zinc-600 text-white'
                    : 'bg-zinc-800 text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {n}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
