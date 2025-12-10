import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { analyzeImageWithAdvancedOCR } from "@/utils/imageProcessor";
import { SudokuGrid as GridType } from "@/utils/sudokuSolver";
import { toast } from "sonner";

interface ImageUploadProps {
  onGridDetected: (grid: GridType, lockedCells: boolean[][]) => void;
  disabled?: boolean;
}

export const ImageUpload = ({ onGridDetected, disabled }: ImageUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Create preview
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    
    setIsProcessing(true);
    setProgress(0);

    try {
      toast.info('Analyzing image...');
      
      const grid = await analyzeImageWithAdvancedOCR(file, (p) => {
        setProgress(p);
      });

      // Check if we got any numbers
      const hasNumbers = grid.some(row => row.some(cell => cell !== null));
      
      if (!hasNumbers) {
        toast.error('No Sudoku grid detected. Please try a clearer image with better lighting.');
        return;
      }

      // Create locked cells array (lock all detected numbers)
      const lockedCells = grid.map(row => row.map(cell => cell !== null));
      
      // Count detected numbers
      const detectedCount = grid.flat().filter(cell => cell !== null).length;
      
      onGridDetected(grid, lockedCells);
      toast.success(`Detected ${detectedCount} numbers! Review and correct if needed.`);
      
      // Clear preview after short delay
      setTimeout(() => {
        setPreviewUrl(null);
        URL.revokeObjectURL(url);
      }, 2000);
      
    } catch (error) {
      console.error('Error processing image:', error);
      toast.error('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
      setProgress(0);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {previewUrl && (
        <div className="relative w-full max-w-xs mx-auto rounded-lg overflow-hidden shadow-[var(--shadow-medium)]">
          <img 
            src={previewUrl} 
            alt="Sudoku preview" 
            className="w-full h-auto"
          />
          {isProcessing && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
              <p className="text-sm text-foreground font-medium">{progress}%</p>
            </div>
          )}
        </div>
      )}

      <Button
        onClick={handleUploadClick}
        disabled={disabled || isProcessing}
        size="lg"
        variant="default"
        className="w-full gap-2 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-medium)] transition-all"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing... {progress}%
          </>
        ) : (
          <>
            <Upload className="w-5 h-5" />
            Upload Sudoku Image
          </>
        )}
      </Button>

      <div className="text-xs text-center text-muted-foreground space-y-1">
        <p>Take a photo or upload an image of a Sudoku puzzle</p>
        <p className="text-[10px]">
          📸 Tips: Good lighting, straight angle, clear grid lines
        </p>
      </div>
    </div>
  );
};
