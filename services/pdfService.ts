import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import { PageText } from '../types';

// Configure worker for PDF.js
// We use unpkg to fetch the worker. The '.mjs' extension is crucial for PDF.js v5+ 
// when loaded in an ESM environment, as the browser tries to import it as a module.
// We use the version from the imported library to ensure compatibility.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/**
 * Extracts text from the PDF to create a skeleton for the AI to analyze.
 * We assume the first 1000 characters of a page are enough to identify headers/chapters.
 */
export const extractPdfSkeleton = async (file: File, onProgress: (current: number, total: number) => void): Promise<PageText[]> => {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument(arrayBuffer);
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;
  const skeleton: PageText[] = [];

  for (let i = 1; i <= numPages; i++) {
    try {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      // Join text items with space, limit to first 800 chars to save context window
      // We prioritize the start of the page where headers usually are.
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
        .slice(0, 800);

      skeleton.push({
        pageNumber: i,
        text: pageText
      });
      
      onProgress(i, numPages);
    } catch (error) {
      console.error(`Error extracting text from page ${i}`, error);
      // Continue even if one page fails
    }
  }

  return skeleton;
};

/**
 * Splits the source PDF into multiple files based on chapter definitions.
 */
export const splitPdf = async (
  sourceFile: File, 
  chapters: { title: string; startPage: number; endPage: number }[]
): Promise<{ fileName: string; blob: Blob }[]> => {
  const sourceArrayBuffer = await sourceFile.arrayBuffer();
  const sourcePdfDoc = await PDFDocument.load(sourceArrayBuffer);
  const results: { fileName: string; blob: Blob }[] = [];

  for (let i = 0; i < chapters.length; i++) {
    const chapter = chapters[i];
    // Create a new PDF
    const subDoc = await PDFDocument.create();
    
    // Calculate indices (pdf-lib uses 0-based index)
    // Ensure we don't go out of bounds
    const startIdx = Math.max(0, chapter.startPage - 1);
    const endIdx = Math.min(sourcePdfDoc.getPageCount() - 1, chapter.endPage - 1);
    
    const pageIndices: number[] = [];
    for (let j = startIdx; j <= endIdx; j++) {
      pageIndices.push(j);
    }

    if (pageIndices.length === 0) continue;

    // Copy pages
    const copiedPages = await subDoc.copyPages(sourcePdfDoc, pageIndices);
    copiedPages.forEach((page) => subDoc.addPage(page));

    // Save
    const pdfBytes = await subDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    
    // Sanitize filename
    const safeTitle = chapter.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    // Add chapter number prefix (e.g., "01_chapter_title.pdf")
    const prefix = (i + 1).toString().padStart(2, '0');
    const fileName = `${prefix}_${safeTitle}.pdf`;
    
    results.push({
      fileName,
      blob
    });
  }

  return results;
};