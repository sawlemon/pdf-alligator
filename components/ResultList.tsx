import React from 'react';
import { SplitResult } from '../types';
import { FileDown, Download, RefreshCw } from 'lucide-react';
import JSZip from 'jszip';

interface ResultListProps {
  results: SplitResult[];
  onReset: () => void;
}

export const ResultList: React.FC<ResultListProps> = ({ results, onReset }) => {

  const handleDownloadOne = (result: SplitResult) => {
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = async () => {
    const zip = new JSZip();
    results.forEach(res => {
      zip.file(res.fileName, res.blob);
    });
    
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alligator_split_chapters.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 px-4 pb-20">
      <div className="bg-gator-50 border border-gator-100 rounded-xl p-8 text-center mb-8">
        <h2 className="text-3xl font-bold text-gator-900 mb-2">Mission Accomplished!</h2>
        <p className="text-gator-700 mb-6">Successfully split into {results.length} separate files.</p>
        
        <div className="flex justify-center gap-4">
          <button 
            onClick={handleDownloadAll}
            className="bg-gator-600 hover:bg-gator-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-gator-200 flex items-center gap-2 transition-transform active:scale-95"
          >
            <Download size={20} />
            Download All as ZIP
          </button>
          <button 
             onClick={onReset}
             className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-colors"
          >
            <RefreshCw size={18} />
            Start Over
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {results.map((res, idx) => (
          <div key={idx} className="bg-white border border-slate-100 p-4 rounded-lg flex items-center justify-between hover:border-gator-200 transition-colors group">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="bg-red-50 text-red-500 p-2 rounded">
                <FileDown size={20} />
              </div>
              <span className="font-medium text-slate-700 truncate" title={res.fileName}>{res.fileName}</span>
            </div>
            <button 
              onClick={() => handleDownloadOne(res)}
              className="text-slate-400 hover:text-gator-600 p-2 transition-colors"
              title="Download PDF"
            >
              <Download size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};