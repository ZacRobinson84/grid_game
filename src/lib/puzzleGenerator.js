// 9 distinct colors — chosen for maximum distinguishability on dark backgrounds
export const COLORS = [
  { name: 'red',     bg: '#ef4444', text: '#fecaca' },
  { name: 'orange',  bg: '#f97316', text: '#fed7aa' },
  { name: 'yellow',  bg: '#eab308', text: '#fef08a' },
  { name: 'green',   bg: '#22c55e', text: '#bbf7d0' },
  { name: 'cyan',    bg: '#06b6d4', text: '#a5f3fc' },
  { name: 'blue',    bg: '#3b82f6', text: '#bfdbfe' },
  { name: 'purple',  bg: '#a855f7', text: '#e9d5ff' },
  { name: 'pink',    bg: '#ec4899', text: '#fbcfe8' },
  { name: 'white',   bg: '#e2e8f0', text: '#1e293b' },
]

export const DIFFICULTIES = {
  easy:   { freebie: true,  sumCount: 8, equationCount: 4, inequalityCount: 3 },
  medium: { freebie: true,  sumCount: 6, equationCount: 3, inequalityCount: 2 },
  hard:   { freebie: false, sumCount: 5, equationCount: 3, inequalityCount: 2 },
  expert: { freebie: false, sumCount: 4, equationCount: 2, inequalityCount: 1 },
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function createMapping() {
  const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])
  const mapping = {}
  COLORS.forEach((c, i) => { mapping[c.name] = numbers[i] })
  return mapping
}

function createGrid() {
  const pool = []
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      pool.push(COLORS[i].name)
    }
  }
  const shuffled = shuffle(pool)
  const grid = []
  for (let r = 0; r < 9; r++) {
    grid.push(shuffled.slice(r * 9, r * 9 + 9))
  }
  return grid
}

function getRowSum(grid, mapping, row) {
  return grid[row].reduce((sum, color) => sum + mapping[color], 0)
}

function getColSum(grid, mapping, col) {
  return grid.reduce((sum, row) => sum + mapping[row[col]], 0)
}

// Generate row/column sum clues — pick a subset totaling `count`
function generateSumClues(grid, mapping, count) {
  const rowIndices = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])
  const colIndices = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])

  const numRows = Math.ceil(count / 2)
  const numCols = count - numRows

  const clues = { rows: {}, cols: {} }

  for (let i = 0; i < numRows && i < 9; i++) {
    clues.rows[rowIndices[i]] = getRowSum(grid, mapping, rowIndices[i])
  }
  for (let i = 0; i < numCols && i < 9; i++) {
    clues.cols[colIndices[i]] = getColSum(grid, mapping, colIndices[i])
  }

  return clues
}

// Generate equation clues, excluding forbidden colors
// Also prevents chain-solving: no two equations should share a color
function generateEquationClues(mapping, count, excludeColors = []) {
  const colorNames = Object.keys(mapping).filter(c => !excludeColors.includes(c))
  const clues = []
  const usedPairs = new Set()
  const usedInEquations = new Set() // track all colors used across equations

  let attempts = 0
  while (clues.length < count && attempts < 200) {
    attempts++
    const a = pick(colorNames)
    const b = pick(colorNames)
    if (a === b) continue
    if (usedPairs.has(`${a},${b}`) || usedPairs.has(`${b},${a}`)) continue

    // Anti-chain: neither a nor b should already appear in an existing equation
    if (usedInEquations.has(a) || usedInEquations.has(b)) continue

    const useMultiply = Math.random() < 0.4
    if (useMultiply) {
      const product = mapping[a] * mapping[b]
      if (product < 6 || product > 60) continue
      usedPairs.add(`${a},${b}`)
      usedInEquations.add(a)
      usedInEquations.add(b)
      clues.push({ type: 'multiply', colors: [a, b], result: product })
    } else {
      usedPairs.add(`${a},${b}`)
      usedInEquations.add(a)
      usedInEquations.add(b)
      clues.push({ type: 'add', colors: [a, b], result: mapping[a] + mapping[b] })
    }
  }

  return clues
}

// Generate inequality clues, excluding forbidden colors
function generateInequalityClues(mapping, count, excludeColors = []) {
  const colorNames = Object.keys(mapping).filter(c => !excludeColors.includes(c))
  const clues = []
  const used = new Set()

  let attempts = 0
  while (clues.length < count && attempts < 100) {
    attempts++
    const a = pick(colorNames)
    const b = pick(colorNames)
    if (a === b || used.has(`${a},${b}`) || used.has(`${b},${a}`)) continue
    if (Math.abs(mapping[a] - mapping[b]) < 2) continue
    used.add(`${a},${b}`)
    if (mapping[a] > mapping[b]) {
      clues.push({ greater: a, lesser: b })
    } else {
      clues.push({ greater: b, lesser: a })
    }
  }

  return clues
}

function generateFreebie(mapping, excludeColors = []) {
  const colorNames = Object.keys(mapping).filter(c => !excludeColors.includes(c))
  const color = pick(colorNames)
  return { color, number: mapping[color] }
}

function satisfiesClues(candidate, grid, clues) {
  const { sumClues, equationClues, inequalityClues, freebie } = clues

  // Check freebie
  if (freebie && candidate[freebie.color] !== freebie.number) return false

  // Check row sums
  for (const [r, expected] of Object.entries(sumClues.rows)) {
    if (getRowSum(grid, candidate, parseInt(r)) !== expected) return false
  }

  // Check col sums
  for (const [c, expected] of Object.entries(sumClues.cols)) {
    if (getColSum(grid, candidate, parseInt(c)) !== expected) return false
  }

  // Check equations
  for (const eq of equationClues) {
    const [a, b] = eq.colors
    if (eq.type === 'add') {
      if (candidate[a] + candidate[b] !== eq.result) return false
    } else {
      if (candidate[a] * candidate[b] !== eq.result) return false
    }
  }

  // Check inequalities
  for (const ineq of inequalityClues) {
    if (candidate[ineq.greater] <= candidate[ineq.lesser]) return false
  }

  return true
}

function countSolutions(grid, clues, colorNames) {
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  let count = 0

  function permute(idx, used, candidate) {
    if (count > 1) return

    if (idx === 9) {
      if (satisfiesClues(candidate, grid, clues)) count++
      return
    }

    const color = colorNames[idx]

    for (const n of numbers) {
      if (used.has(n)) continue

      // Early pruning: freebie
      if (clues.freebie && clues.freebie.color === color && n !== clues.freebie.number) continue

      let valid = true

      // Early pruning: equations
      for (const eq of clues.equationClues) {
        const [a, b] = eq.colors
        const aVal = a === color ? n : candidate[a]
        const bVal = b === color ? n : candidate[b]
        if (aVal !== undefined && bVal !== undefined) {
          if (eq.type === 'add' && aVal + bVal !== eq.result) { valid = false; break }
          if (eq.type === 'multiply' && aVal * bVal !== eq.result) { valid = false; break }
        }
      }
      if (!valid) continue

      // Early pruning: inequalities
      for (const ineq of clues.inequalityClues) {
        const gVal = ineq.greater === color ? n : candidate[ineq.greater]
        const lVal = ineq.lesser === color ? n : candidate[ineq.lesser]
        if (gVal !== undefined && lVal !== undefined && gVal <= lVal) { valid = false; break }
      }
      if (!valid) continue

      // Early pruning: row sums — if all colors in a row are assigned, check sum
      for (const [r, expected] of Object.entries(clues.sumClues.rows)) {
        const row = grid[parseInt(r)]
        let sum = 0
        let allKnown = true
        for (const c of row) {
          const val = c === color ? n : candidate[c]
          if (val === undefined) { allKnown = false; break }
          sum += val
        }
        if (allKnown && sum !== expected) { valid = false; break }
      }
      if (!valid) continue

      candidate[color] = n
      used.add(n)
      permute(idx + 1, used, candidate)
      delete candidate[color]
      used.delete(n)
    }
  }

  permute(0, new Set(), {})
  return count
}

// Add more clues until the puzzle has exactly one solution
function ensureUniqueSolution(grid, mapping, clues, colorNames, excludeColors) {
  let maxAttempts = 20

  while (maxAttempts-- > 0) {
    const solutions = countSolutions(grid, clues, colorNames)
    if (solutions === 1) return true
    if (solutions === 0) return false // over-constrained, bail

    // Add another clue to constrain further
    const type = randomInt(0, 2)
    if (type === 0) {
      const allIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8]
      const unusedRows = allIndices.filter(i => !(i in clues.sumClues.rows))
      const unusedCols = allIndices.filter(i => !(i in clues.sumClues.cols))
      if (unusedRows.length > 0 && (Math.random() < 0.5 || unusedCols.length === 0)) {
        const r = pick(unusedRows)
        clues.sumClues.rows[r] = getRowSum(grid, mapping, r)
      } else if (unusedCols.length > 0) {
        const c = pick(unusedCols)
        clues.sumClues.cols[c] = getColSum(grid, mapping, c)
      }
    } else if (type === 1) {
      const extra = generateEquationClues(mapping, 1, excludeColors)
      if (extra.length > 0) clues.equationClues.push(extra[0])
    } else {
      const extra = generateInequalityClues(mapping, 1, excludeColors)
      if (extra.length > 0) clues.inequalityClues.push(extra[0])
    }
  }

  return false
}

export function generatePuzzle(difficulty = 'medium') {
  const config = DIFFICULTIES[difficulty]
  const colorNames = COLORS.map(c => c.name)

  for (let attempt = 0; attempt < 50; attempt++) {
    const mapping = createMapping()
    const grid = createGrid()

    // Generate freebie first (if applicable) so we can exclude it from equations
    const freebie = config.freebie ? generateFreebie(mapping) : null
    const excludeColors = freebie ? [freebie.color] : []

    const clues = {
      sumClues: generateSumClues(grid, mapping, config.sumCount),
      equationClues: generateEquationClues(mapping, config.equationCount, excludeColors),
      inequalityClues: generateInequalityClues(mapping, config.inequalityCount, excludeColors),
      freebie,
    }

    if (ensureUniqueSolution(grid, mapping, clues, colorNames, excludeColors)) {
      return { grid, mapping, clues, difficulty }
    }
  }

  // Fallback — reveal all sums
  const mapping = createMapping()
  const grid = createGrid()
  const freebie = config.freebie ? generateFreebie(mapping) : null
  const excludeColors = freebie ? [freebie.color] : []
  const clues = {
    sumClues: {
      rows: Object.fromEntries([0,1,2,3,4,5,6,7,8].map(r => [r, getRowSum(grid, mapping, r)])),
      cols: Object.fromEntries([0,1,2,3,4,5,6,7,8].map(c => [c, getColSum(grid, mapping, c)])),
    },
    equationClues: generateEquationClues(mapping, config.equationCount, excludeColors),
    inequalityClues: generateInequalityClues(mapping, config.inequalityCount, excludeColors),
    freebie,
  }
  return { grid, mapping, clues, difficulty }
}

export function checkSolution(playerMapping, actualMapping) {
  let correct = 0
  for (const c of COLORS) {
    if (playerMapping[c.name] === actualMapping[c.name]) correct++
  }
  return { solved: correct === 9, correct }
}
