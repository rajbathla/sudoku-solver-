"use client"

import { useState, useEffect } from "react"
import type { SudokuGrid as GridType } from "@/utils/sudokuSolver"
import { cn } from "@/lib/utils"

interface SudokuGridProps {
  grid: GridType
  onChange?: (row: number, col: number, value: number | null) => void
  lockedCells?: boolean[][]
  disabled?: boolean
}

export const SudokuGrid = ({ grid, onChange, lockedCells, disabled = false }: SudokuGridProps) => {
  const [animatedCells, setAnimatedCells] = useState<Set<string>>(new Set())

  useEffect(
    () => {},
    [
      /* ... existing code ... */
    ],
  )

  const handleCellChange = (row: number, col: number, value: string) => {
    if (disabled || (lockedCells && lockedCells[row][col])) return

    if (onChange) {
      const numValue = value === "" ? null : Number.parseInt(value)
      if (numValue === null || (numValue >= 1 && numValue <= 9)) {
        onChange(row, col, numValue)
      }
    }
  }

  const getCellClassName = (row: number, col: number) => {
    const isLocked = lockedCells?.[row]?.[col]

    return cn(
      "w-full h-full flex items-center justify-center text-lg font-medium transition-all duration-200",
      "border border-border bg-card",
      "focus:outline-none focus:ring-2 focus:ring-primary focus:z-10",
      isLocked && "bg-muted text-muted-foreground font-semibold",
      !isLocked && "hover:bg-accent",
      disabled && "cursor-not-allowed",
    )
  }

  const getBoxClassName = (boxRow: number, boxCol: number) => {
    return cn(
      "grid grid-cols-3 gap-0",
      boxCol < 2 && "border-r-2 border-primary/30",
      boxRow < 2 && "border-b-2 border-primary/30",
    )
  }

  return (
    <div className="inline-block bg-background p-2 rounded-lg shadow-[var(--shadow-medium)]">
      <div className="grid grid-cols-3 gap-0">
        {[0, 1, 2].map((boxRow) =>
          [0, 1, 2].map((boxCol) => (
            <div key={`box-${boxRow}-${boxCol}`} className={getBoxClassName(boxRow, boxCol)}>
              {[0, 1, 2].map((cellRow) =>
                [0, 1, 2].map((cellCol) => {
                  const row = boxRow * 3 + cellRow
                  const col = boxCol * 3 + cellCol
                  const value = grid[row][col]

                  return (
                    <input
                      key={`cell-${row}-${col}`}
                      type="text"
                      maxLength={1}
                      value={value ?? ""}
                      onChange={(e) => handleCellChange(row, col, e.target.value)}
                      disabled={disabled || (lockedCells && lockedCells[row][col])}
                      className={getCellClassName(row, col)}
                      style={{
                        width: "clamp(32px, 8vw, 52px)",
                        height: "clamp(32px, 8vw, 52px)",
                        textAlign: "center",
                      }}
                    />
                  )
                }),
              )}
            </div>
          )),
        )}
      </div>
    </div>
  )
}
