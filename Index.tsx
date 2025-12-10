"use client"

import { useState } from "react"
import { SudokuGrid } from "@/components/SudokuGrid"
import { GridEditor } from "@/components/GridEditor"
import { Button } from "@/components/ui/button"
import {
  createEmptyGrid,
  solveSudokuFast,
  samplePuzzles,
  type SudokuGrid as GridType,
  hasInitialConflicts,
} from "@/utils/sudokuSolver"
import { RotateCcw, Lightbulb, CheckCircle, Zap } from "lucide-react"
import { toast } from "sonner"

const Index = () => {
  const [grid, setGrid] = useState<GridType>(createEmptyGrid())
  const [lockedCells, setLockedCells] = useState<boolean[][]>(
    Array(9)
      .fill(null)
      .map(() => Array(9).fill(false)),
  )
  const [isSolving, setIsSolving] = useState(false)
  const [showGridEditor, setShowGridEditor] = useState(false)
  const [tempGrid, setTempGrid] = useState<GridType>(createEmptyGrid())
  const [tempLocked, setTempLocked] = useState<boolean[][]>(
    Array(9)
      .fill(null)
      .map(() => Array(9).fill(false)),
  )

  const handleCellChange = (row: number, col: number, value: number | null) => {
    const newGrid = grid.map((r) => [...r])
    newGrid[row][col] = value
    setGrid(newGrid)
  }

  const handleSolve = async () => {
    setIsSolving(true)
    try {
      if (hasInitialConflicts(grid)) {
        toast.error("Invalid Sudoku! Duplicate numbers found in row, column, or 3x3 box.")
        setIsSolving(false)
        return
      }

      const gridCopy = grid.map((row) => [...row])
      const solvedGrid = solveSudokuFast(gridCopy)

      if (!solvedGrid) {
        toast.error("Unable to solve this puzzle. Please check your input.")
        setIsSolving(false)
        return
      }

      setGrid(solvedGrid)
      toast.success("Puzzle solved instantly with MRV optimization!")
    } catch (error) {
      toast.error("Error solving puzzle. Please try again.")
    } finally {
      setIsSolving(false)
    }
  }

  const handleClear = () => {
    setGrid(createEmptyGrid())
    setLockedCells(
      Array(9)
        .fill(null)
        .map(() => Array(9).fill(false)),
    )
    toast.info("Grid cleared")
  }

  const handleLoadSample = (index: number) => {
    const sample = samplePuzzles[index]
    setGrid(sample.map((row) => [...row]))
    const locked = sample.map((row) => row.map((cell) => cell !== null))
    setLockedCells(locked)
    toast.success(`Sample puzzle ${index + 1} loaded`)
  }

  const handleConfirmGrid = (confirmedGrid: GridType, locked: boolean[][]) => {
    setGrid(confirmedGrid)
    setLockedCells(locked)
    toast.success("Grid ready!")
  }

  return (
    <div className="min-h-screen bg-[var(--gradient-bg)] flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl space-y-8 animate-fade-in">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <Zap className="w-8 h-8 text-primary" />
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground">Sudoku Solver</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Enter a puzzle manually and solve it instantly with MRV optimization
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-card rounded-xl p-6 shadow-[var(--shadow-soft)] space-y-4">
          <h2 className="text-xl font-semibold text-center text-foreground">Enter Your Sudoku Puzzle</h2>
          <p className="text-sm text-center text-muted-foreground">
            Type numbers directly into the grid below. Leave empty cells blank.
          </p>
        </div>

        {/* Sudoku Grid */}
        <div className="flex justify-center">
          <SudokuGrid grid={grid} onChange={handleCellChange} lockedCells={lockedCells} disabled={isSolving} />
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 justify-center">
            <Button
              onClick={handleSolve}
              disabled={isSolving}
              size="lg"
              className="gap-2 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-medium)] transition-all"
            >
              <Zap className="w-4 h-4" />
              {isSolving ? "Solving..." : "Solve Puzzle"}
            </Button>

            <Button
              onClick={handleClear}
              disabled={isSolving}
              variant="outline"
              size="lg"
              className="gap-2 bg-transparent"
            >
              <RotateCcw className="w-4 h-4" />
              Clear Grid
            </Button>

            <Button
              onClick={() => {
                setTempGrid(grid)
                setTempLocked(lockedCells)
                setShowGridEditor(true)
              }}
              disabled={isSolving}
              variant="secondary"
              size="lg"
              className="gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              Review Grid
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 justify-center items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lightbulb className="w-4 h-4" />
              <span>Try a sample:</span>
            </div>
            {samplePuzzles.map((_, index) => (
              <Button
                key={index}
                onClick={() => handleLoadSample(index)}
                disabled={isSolving}
                variant="secondary"
                size="sm"
              >
                Puzzle {index + 1}
              </Button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="text-center text-sm text-muted-foreground bg-card/50 backdrop-blur-sm rounded-lg p-4 shadow-[var(--shadow-soft)]">
          <p>
            Powered by MRV (Minimum Remaining Values) heuristic for optimized solving.
          </p>
        </div>
      </div>

      {/* Grid Editor Dialog */}
      <GridEditor
        grid={tempGrid}
        lockedCells={tempLocked}
        open={showGridEditor}
        onOpenChange={setShowGridEditor}
        onConfirm={handleConfirmGrid}
      />
    </div>
  )
}

export default Index
