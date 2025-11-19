import React from 'react';
import { ChapterDefinition } from '../types';
import { Check, Edit2, Trash2, BookOpen, ArrowRight } from 'lucide-react';

interface ChapterReviewProps {
  chapters: ChapterDefinition[];
  onConfirm: () => void;
  onCancel: () => void;
}

export const ChapterReview: React.FC<ChapterReviewProps> = ({ chapters, onConfirm, onCancel }) => {
  return (
    <div className="w-full max-w-4xl mx-auto mt-8 px-4 pb-20">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Chapter Detection</h2>
          <p className="text-slate-500">The alligator found {chapters.length} logical segments.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            className="bg-gator-600 hover:bg-gator-700 text-white px-6 py-2 rounded-lg font-semibold shadow-lg shadow-gator-200 flex items-center gap-2 transition-all active:scale-95"
          >
            <Check size={18} />
            Split Now
          </button>
        </div>
      </div>

      <div className="grid gap-3">
        {chapters.map((chapter, idx) => (
          <div 
            key={idx} 
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow group"
          >
            <div className="flex items-start gap-4">
              <div className="bg-slate-100 text-slate-500 font-mono text-sm w-8 h-8 flex items-center justify-center rounded-md mt-1">
                {idx + 1}
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 group-hover:text-gator-700 transition-colors">
                  {chapter.title}
                </h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                  <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-mono">Page {chapter.startPage}</span>
                  <ArrowRight size={12} />
                  <span className="bg-slate-100 px-2 py-0.5 rounded text-xs font-mono">Page {chapter.endPage}</span>
                  <span className="text-slate-300">|</span>
                  <span>{chapter.endPage - chapter.startPage + 1} pages</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 md:border-l md:border-slate-100 md:pl-4">
               <div className="text-xs bg-gator-50 text-gator-700 px-2 py-1 rounded border border-gator-100">
                 Ready to split
               </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-8 bg-blue-50 border border-blue-100 rounded-lg p-4 flex gap-3 text-blue-800 text-sm">
         <BookOpen className="shrink-0 w-5 h-5" />
         <p>
           <strong>Note:</strong> Front matter (covers, TOC) and back matter (index) have been automatically excluded from this list based on the AI analysis.
         </p>
      </div>
    </div>
  );
};