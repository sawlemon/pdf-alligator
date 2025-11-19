import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { ProcessingStatus } from './components/ProcessingStatus';
import { ChapterReview } from './components/ChapterReview';
import { ResultList } from './components/ResultList';
import { extractPdfSkeleton, splitPdf } from './services/pdfService';
import { analyzePdfStructure, verifyChapterStructure } from './services/geminiService';
import { AppState, ChapterDefinition, ProcessingStep, SplitResult } from './types';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [steps, setSteps] = useState<ProcessingStep[]>([]);
  const [chapters, setChapters] = useState<ChapterDefinition[]>([]);
  const [splitResults, setSplitResults] = useState<SplitResult[]>([]);

  const addLog = (message: string, status: ProcessingStep['status'] = 'processing') => {
    const id = Math.random().toString(36).substr(2, 9);
    setSteps(prev => {
      // Mark previous processing steps as completed
      const updated = prev.map(s => s.status === 'processing' ? { ...s, status: 'completed' as const } : s);
      return [...updated, { id, message, status }];
    });
  };

  const handleFileSelect = useCallback(async (file: File) => {
    setCurrentFile(file);
    setAppState(AppState.ANALYZING);
    setSteps([]);

    try {
      addLog(`Initializing alligator protocol for ${file.name}...`);
      
      // Step 1: Extract Text
      addLog("Chewing through PDF pages to extract text skeleton...");
      const skeleton = await extractPdfSkeleton(file, (current, total) => {
         if (current % 10 === 0 || current === total) {
             // Optional: Update a specific progress bar here if needed
         }
      });
      addLog(`Text extracted from ${skeleton.length} pages.`, 'completed');

      // Step 2: AI Analysis
      addLog("Sending skeletal structure to Gemini 3 Pro for deep analysis...");
      let detectedChapters = await analyzePdfStructure(skeleton);
      
      if (detectedChapters.length === 0) {
        throw new Error("Gemini couldn't find any clear chapters. The PDF might be an image scan or unstructured.");
      }
      addLog(`Initial scan identified ${detectedChapters.length} chapters.`, 'completed');

      // Step 3: Verification / Re-Analysis
      addLog("Performing QA Check: Verifying page numbers and chapter starts...", "processing");
      const verification = await verifyChapterStructure(skeleton, detectedChapters);

      if (verification.isAccurate) {
        addLog("Verification passed. Structure confirmed accurate.", "completed");
      } else {
        addLog(`Adjustment needed: ${verification.reasoning}`, "processing");
        addLog("Re-analyzing PDF structure to fix page boundaries...", "processing");
        // Use the corrected chapters from the verification step
        detectedChapters = verification.correctedChapters;
        
        if (detectedChapters.length === 0) {
             throw new Error("Verification resulted in no valid chapters.");
        }
        addLog("Structure corrections applied successfully.", "completed");
      }

      setChapters(detectedChapters);
      setAppState(AppState.CONFIRMING);

    } catch (error: any) {
      console.error(error);
      addLog(`Critical Error: ${error.message}`, 'error');
      setAppState(AppState.ERROR);
    }
  }, []);

  const handleConfirmSplit = async () => {
    if (!currentFile || chapters.length === 0) return;

    setAppState(AppState.SPLITTING);
    addLog("Initiating split sequence based on confirmed map...", 'processing');

    try {
      const results = await splitPdf(currentFile, chapters);
      
      // Convert simplified results to full SplitResult with page counts (approximated)
      const fullResults: SplitResult[] = results.map((r, i) => ({
        ...r,
        pageCount: chapters[i].endPage - chapters[i].startPage + 1
      }));

      setSplitResults(fullResults);
      addLog("Splitting complete. Alligator is full.", 'completed');
      setAppState(AppState.COMPLETED);
    } catch (error: any) {
      console.error(error);
      addLog(`Splitting Error: ${error.message}`, 'error');
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setCurrentFile(null);
    setSteps([]);
    setChapters([]);
    setSplitResults([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <Header />

      <main className="flex-grow w-full relative">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-gator-100/50 to-transparent -z-10" />

        <div className="container mx-auto px-4 py-8">
          
          {appState === AppState.IDLE && (
            <UploadZone onFileSelect={handleFileSelect} />
          )}

          {(appState === AppState.ANALYZING || appState === AppState.SPLITTING || appState === AppState.ERROR) && (
            <ProcessingStatus steps={steps} />
          )}

          {appState === AppState.CONFIRMING && (
            <ChapterReview 
              chapters={chapters} 
              onConfirm={handleConfirmSplit} 
              onCancel={handleReset} 
            />
          )}

          {appState === AppState.COMPLETED && (
            <ResultList results={splitResults} onReset={handleReset} />
          )}

        </div>
      </main>
      
      <footer className="py-6 text-center text-slate-400 text-sm">
        <p>PDF Alligator &copy; {new Date().getFullYear()} • Powered by Gemini 3 Pro</p>
      </footer>
    </div>
  );
}