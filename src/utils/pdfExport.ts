import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';

interface PDFExportOptions {
  fileName?: string;
  backgroundColor?: string;
  marginMm?: number;
  orientation?: 'portrait' | 'landscape';
}

/**
 * Converts a DOM element (Article, Flyer, or Poster) into a downloadable PDF file
 * with high DPI and automatic multi-page splitting.
 */
export async function exportElementToPDF(
  element: HTMLElement,
  options: PDFExportOptions = {}
): Promise<void> {
  const {
    fileName = 'Gioi_Thieu_Sach_Thu_Vien.pdf',
    backgroundColor = '#FAF8F5',
    marginMm = 8,
    orientation = 'portrait',
  } = options;

  try {
    // 1. Capture element to high-res PNG
    const dataUrl = await toPng(element, {
      quality: 0.98,
      pixelRatio: 2.5, // 2.5x for sharp crisp text in PDF
      backgroundColor,
      cacheBust: true,
    });

    // 2. Create Image object to measure natural dimensions
    const img = new Image();
    img.src = dataUrl;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });

    // 3. Setup jsPDF A4 Document
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const usableWidth = pageWidth - marginMm * 2;
    const usableHeight = pageHeight - marginMm * 2;

    // Calculate scaled height based on usable width
    const imgRatio = img.height / img.width;
    const scaledImgHeight = usableWidth * imgRatio;

    if (scaledImgHeight <= usableHeight) {
      // Single Page PDF
      pdf.addImage(
        dataUrl,
        'PNG',
        marginMm,
        marginMm,
        usableWidth,
        scaledImgHeight,
        undefined,
        'FAST'
      );
    } else {
      // Multi-Page Paginated PDF using Canvas Slicing
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Canvas 2D context not available');
      }

      // Height of one page chunk in image pixel units
      const pxPageHeight = (usableHeight / usableWidth) * img.width;
      let renderedPxHeight = 0;
      let pageIndex = 0;

      while (renderedPxHeight < img.height) {
        if (pageIndex > 0) {
          pdf.addPage();
        }

        const remainingPxHeight = img.height - renderedPxHeight;
        const currentChunkPxHeight = Math.min(pxPageHeight, remainingPxHeight);

        canvas.width = img.width;
        canvas.height = currentChunkPxHeight;

        // Fill background
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw chunk from source image
        ctx.drawImage(
          img,
          0,
          renderedPxHeight,
          img.width,
          currentChunkPxHeight,
          0,
          0,
          canvas.width,
          currentChunkPxHeight
        );

        const chunkDataUrl = canvas.toDataURL('image/png', 0.98);
        const currentChunkMmHeight = (currentChunkPxHeight / img.width) * usableWidth;

        pdf.addImage(
          chunkDataUrl,
          'PNG',
          marginMm,
          marginMm,
          usableWidth,
          currentChunkMmHeight,
          undefined,
          'FAST'
        );

        renderedPxHeight += currentChunkPxHeight;
        pageIndex++;
      }
    }

    // 4. Trigger download
    const cleanFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    pdf.save(cleanFileName);
  } catch (error) {
    console.error('PDF Export Error:', error);
    throw error;
  }
}