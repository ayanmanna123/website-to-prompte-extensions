import React, { useState } from 'react';
import { Copy, Download, Check } from 'lucide-react';

export default function ThemePromptResult({ promptText, themeData }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([promptText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'neo-brutalist-theme-prompt.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(themeData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'theme-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full mt-6 flex flex-col gap-4">
      <div className="relative border-neo shadow-neo bg-[#FFCC00] p-4 group">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-black mix-blend-difference text-white uppercase tracking-wider text-xl uppercase">Generated Prompt</h3>
          
          <div className="flex gap-2">
            <button 
              onClick={handleCopy}
              className="bg-white border-neo shadow-neo p-2 transition-all hover-shadow-neo active-press-neo flex items-center justify-center cursor-pointer"
              title="Copy Prompt"
            >
              {copied ? <Check size={20} className="text-green-600 font-bold" /> : <Copy size={20} className="text-black" />}
            </button>
          </div>
        </div>
        
        <textarea 
          readOnly
          value={promptText}
          className="w-full min-h-[220px] p-4 bg-white text-black font-mono text-sm border-neo shadow-neo resize-y focus:outline-none"
        />
      </div>

      <div className="flex gap-4 mb-4">
          <button 
            onClick={handleDownload}
            className="flex-1 bg-[#34C759] text-black border-neo shadow-neo p-3 font-black uppercase text-sm flex items-center justify-center gap-2 hover-shadow-neo active-press-neo transition-all cursor-pointer"
          >
            <Download size={18} />
            DL TXT
          </button>
          
          <button 
            onClick={handleExportJSON}
            className="flex-1 bg-[#00E676] text-black border-neo shadow-neo p-3 font-black uppercase text-sm flex items-center justify-center gap-2 hover-shadow-neo active-press-neo transition-all cursor-pointer"
          >
            <Download size={18} />
            DL JSON
          </button>
      </div>
    </div>
  );
}
