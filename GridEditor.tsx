import * as React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SudokuGrid as GridType } from "@/utils/sudokuSolver";
import { SudokuGrid } from "./SudokuGrid";
import { Check, X } from "lucide-react";

interface GridEditorProps {
  grid: GridType;
  lockedCells: boolean[][];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (grid: GridType, lockedCells: boolean[][]) => void;
}

export const GridEditor = ({ 
  grid, 
  lockedCells,
  open, 
  onOpenChange, 
  onConfirm 
}: GridEditorProps) => {
  const [editGrid, setEditGrid] = React.useState<GridType>(grid);
  const [editLocked, setEditLocked] = React.useState<boolean[][]>(lockedCells);

  React.useEffect(() => {
    setEditGrid(grid.map(row => [...row]));
    setEditLocked(lockedCells.map(row => [...row]));
  }, [grid, lockedCells, open]);

  const handleCellChange = (row: number, col: number, value: number | null) => {
    const newGrid = editGrid.map(r => [...r]);
    newGrid[row][col] = value;
    setEditGrid(newGrid);
    
    // Update locked status - if user enters a value, lock it
    const newLocked = editLocked.map(r => [...r]);
    newLocked[row][col] = value !== null;
    setEditLocked(newLocked);
  };

  const handleConfirm = () => {
    onConfirm(editGrid, editLocked);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-fit">
        <DialogHeader>
          <DialogTitle>Review & Edit Grid</DialogTitle>
          <DialogDescription>
            Verify the detected numbers and make corrections if needed
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col items-center gap-6 py-4">
          <SudokuGrid
            grid={editGrid}
            onChange={handleCellChange}
            lockedCells={undefined}
          />
          
          <div className="flex gap-3">
            <Button onClick={handleConfirm} size="lg" className="gap-2">
              <Check className="w-4 h-4" />
              Confirm Grid
            </Button>
            <Button 
              onClick={() => onOpenChange(false)} 
              variant="outline" 
              size="lg"
              className="gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
