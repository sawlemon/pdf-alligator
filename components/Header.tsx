import React from 'react';
import { FileJson, Scissors, Zap } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gator-950 text-white py-6 px-4 shadow-lg border-b-4 border-gator-500">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gator-500 p-2 rounded-lg shadow-inner shadow-gator-900">
            <Scissors className="w-8 h-8 text-gator-950" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight font-mono">PDF Alligator</h1>
            <p className="text-gator-400 text-xs font-medium tracking-wider uppercase">Intelligent Splitter</p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium text-gator-200 hidden sm:flex">
          <div className="flex items-center gap-2">
            <FileJson className="w-4 h-4" />
            <span>Content Analysis</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span>Powered by Gemini</span>
          </div>
        </div>
      </div>
    </header>
  );
};