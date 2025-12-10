export type SudokuGrid = (number | null)[][]

export interface SolverStep {
  row: number
  col: number
  value: number
}

const isValid = (grid: SudokuGrid, row: number, col: number, num: number): boolean => {
  // Check row
  for (let x = 0; x < 9; x++) {
    if (grid[row][x] === num) return false
  }

  // Check column
  for (let x = 0; x < 9; x++) {
    if (grid[x][col] === num) return false
  }

  // Check 3x3 box
  const startRow = row - (row % 3)
  const startCol = col - (col % 3)
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (grid[i + startRow][j + startCol] === num) return false
    }
  }

  return true
}

const getPossibleCandidates = (grid: SudokuGrid, row: number, col: number): Set<number> => {
  const candidates = new Set<number>()
  for (let num = 1; num <= 9; num++) {
    if (isValid(grid, row, col, num)) {
      candidates.add(num)
    }
  }
  return candidates
}

const findMRVCell = (grid: SudokuGrid): { row: number; col: number; candidates: Set<number> } | null => {
  let minCandidates = 10
  let bestCell = null
  let bestCandidates = new Set<number>()

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === null) {
        const candidates = getPossibleCandidates(grid, row, col)
        if (candidates.size === 0) {
          return { row, col, candidates } // Dead end, return immediately
        }
        if (candidates.size < minCandidates) {
          minCandidates = candidates.size
          bestCell = { row, col }
          bestCandidates = candidates
        }
      }
    }
  }

  return bestCell ? { ...bestCell, candidates: bestCandidates } : null
}

export const solveSudoku = (grid: SudokuGrid): boolean => {
  const cell = findMRVCell(grid)

  if (cell === null) {
    return true // All cells filled, puzzle solved
  }

  const { row, col, candidates } = cell

  for (const num of candidates) {
    grid[row][col] = num
    if (solveSudoku(grid)) {
      return true
    }
    grid[row][col] = null
  }

  return false
}

export const hasInitialConflicts = (grid: SudokuGrid): boolean => {
  // Check rows
  for (let row = 0; row < 9; row++) {
    const seen = new Set<number>()
    for (let col = 0; col < 9; col++) {
      const num = grid[row][col]
      if (num !== null) {
        if (seen.has(num)) return true
        seen.add(num)
      }
    }
  }

  // Check columns
  for (let col = 0; col < 9; col++) {
    const seen = new Set<number>()
    for (let row = 0; row < 9; row++) {
      const num = grid[row][col]
      if (num !== null) {
        if (seen.has(num)) return true
        seen.add(num)
      }
    }
  }

  // Check 3x3 boxes
  for (let boxRow = 0; boxRow < 9; boxRow += 3) {
    for (let boxCol = 0; boxCol < 9; boxCol += 3) {
      const seen = new Set<number>()
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const num = grid[boxRow + i][boxCol + j]
          if (num !== null) {
            if (seen.has(num)) return true
            seen.add(num)
          }
        }
      }
    }
  }

  return false
}

export const solveSudokuFast = (grid: SudokuGrid): SudokuGrid | null => {
  const gridCopy = grid.map((row) => [...row])
  if (solveSudoku(gridCopy)) {
    return gridCopy
  }
  return null
}

export const createEmptyGrid = (): SudokuGrid => {
  return Array(9)
    .fill(null)
    .map(() => Array(9).fill(null))
}

export const samplePuzzles: SudokuGrid[] = [
  [
    [5, 3, null, null, 7, null, null, null, null],
    [6, null, null, 1, 9, 5, null, null, null],
    [null, 9, 8, null, null, null, null, 6, null],
    [8, null, null, null, 6, null, null, null, 3],
    [4, null, null, 8, null, 3, null, null, 1],
    [7, null, null, null, 2, null, null, null, 6],
    [null, 6, null, null, null, null, 2, 8, null],
    [null, null, null, 4, 1, 9, null, null, 5],
    [null, null, null, null, 8, null, null, 7, 9],
  ],
  [
    [null, null, null, 2, 6, null, 7, null, 1],
    [6, 8, null, null, 7, null, null, 9, null],
    [1, 9, null, null, null, 4, 5, null, null],
    [8, 2, null, 1, null, null, null, 4, null],
    [null, null, 4, 6, null, 2, 9, null, null],
    [null, 5, null, null, null, 3, null, 2, 8],
    [null, null, 9, 3, null, null, null, 7, 4],
    [null, 4, null, null, 5, null, null, 3, 6],
    [7, null, 3, null, 1, 8, null, null, null],
  ],
]
