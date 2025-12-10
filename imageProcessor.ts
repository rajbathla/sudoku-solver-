import Tesseract from 'tesseract.js';
import { SudokuGrid } from './sudokuSolver';

export const processImageToGrid = async (
  imageFile: File,
  onProgress?: (progress: number) => void
): Promise<SudokuGrid> => {
  const { data: { text } } = await Tesseract.recognize(
    imageFile,
    'eng',
    {
      logger: (m) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      },
    }
  );

  // Extract all digits from the OCR result
  const digits = text.replace(/[^0-9\s]/g, '').trim();
  const numbers = digits.split(/\s+/).map(d => parseInt(d)).filter(n => !isNaN(n) && n >= 1 && n <= 9);

  // Create 9x9 grid
  const grid: SudokuGrid = Array(9).fill(null).map(() => Array(9).fill(null));
  
  // Fill grid with detected numbers (up to 81 cells)
  let index = 0;
  for (let row = 0; row < 9 && index < numbers.length; row++) {
    for (let col = 0; col < 9 && index < numbers.length; col++) {
      grid[row][col] = numbers[index];
      index++;
    }
  }

  return grid;
};

export const analyzeImageWithAdvancedOCR = async (
  imageFile: File,
  onProgress?: (progress: number) => void
): Promise<SudokuGrid> => {
  // Create a canvas to preprocess the image
  const img = await createImageBitmap(imageFile);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  if (!ctx) throw new Error('Could not get canvas context');

  // Resize image to standard size for better processing
  const targetSize = 900; // 9x9 grid, 100px per cell
  canvas.width = targetSize;
  canvas.height = targetSize;
  
  // Draw image scaled
  ctx.drawImage(img, 0, 0, targetSize, targetSize);
  
  // Advanced preprocessing for better OCR
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  // Convert to grayscale with improved contrast
  for (let i = 0; i < data.length; i += 4) {
    const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
    // Adaptive thresholding - better for varying lighting
    const threshold = avg > 140 ? 255 : 0;
    data[i] = threshold;
    data[i + 1] = threshold;
    data[i + 2] = threshold;
  }
  
  ctx.putImageData(imageData, 0, 0);
  
  // Process grid cell by cell for better accuracy
  const grid: SudokuGrid = Array(9).fill(null).map(() => Array(9).fill(null));
  const cellSize = targetSize / 9;
  
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const x = col * cellSize;
      const y = row * cellSize;
      
      // Extract cell with padding to avoid grid lines
      const padding = cellSize * 0.15;
      const cellCanvas = document.createElement('canvas');
      const cellCtx = cellCanvas.getContext('2d');
      
      if (!cellCtx) continue;
      
      const cellWidth = cellSize - padding * 2;
      cellCanvas.width = cellWidth;
      cellCanvas.height = cellWidth;
      
      cellCtx.drawImage(
        canvas,
        x + padding, y + padding, cellWidth, cellWidth,
        0, 0, cellWidth, cellWidth
      );
      
      // Check if cell appears empty (mostly white)
      const cellData = cellCtx.getImageData(0, 0, cellWidth, cellWidth);
      const whitePixels = cellData.data.filter((v, i) => i % 4 === 0 && v > 200).length;
      const totalPixels = cellWidth * cellWidth;
      
      // Skip if cell is mostly white (likely empty)
      if (whitePixels / totalPixels > 0.85) {
        continue;
      }
      
      try {
        // Convert cell to blob for OCR
        const cellBlob = await new Promise<Blob>((resolve) => {
          cellCanvas.toBlob((b) => resolve(b!), 'image/png');
        });
        
        // Run OCR on individual cell
        const { data: { text } } = await Tesseract.recognize(
          cellBlob,
          'eng',
          {
            logger: (m) => {
              if (m.status === 'recognizing text' && onProgress) {
                const cellProgress = ((row * 9 + col) / 81) * 100;
                onProgress(Math.round(cellProgress));
              }
            },
          }
        );
        
        // Extract only single digit
        const digits = text.replace(/[^1-9]/g, '');
        if (digits.length > 0) {
          const num = parseInt(digits[0]);
          if (num >= 1 && num <= 9) {
            grid[row][col] = num;
          }
        }
      } catch (error) {
        console.error(`Error processing cell ${row},${col}:`, error);
      }
    }
  }

  return grid;
};
