
import React from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { BusinessData } from '../types';

interface DataUploaderProps {
  onDataLoaded: (data: BusinessData) => void;
  currentData: BusinessData | null;
  onClear: () => void;
}

const DataUploader: React.FC<DataUploaderProps> = ({ onDataLoaded, currentData, onClear }) => {
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1, 100).map(line => {
        const values = line.split(',');
        const obj: any = {};
        headers.forEach((header, i) => {
          obj[header] = values[i]?.trim();
        });
        return obj;
      });

      // Simple summary for Gemini
      const summary = `
        This dataset has ${lines.length} rows and ${headers.length} columns.
        Headers: ${headers.join(', ')}.
        First 3 rows of data: ${JSON.stringify(rows.slice(0, 3))}
      `;

      onDataLoaded({
        headers,
        rows,
        summary,
        fileName: file.name
      });
    };
    reader.readAsText(file);
  };

  if (currentData) {
    return (
      <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 p-2 rounded-lg text-sm text-blue-700">
        <FileText className="w-4 h-4" />
        <span className="font-medium truncate max-w-[150px]">{currentData.fileName}</span>
        <button 
          onClick={onClear}
          className="ml-auto p-1 hover:bg-blue-100 rounded-full"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative group">
      <input
        type="file"
        accept=".csv"
        onChange={handleFileUpload}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 group-hover:bg-slate-50 transition-colors">
        <Upload className="w-4 h-4" />
        Upload Data (CSV)
      </div>
    </div>
  );
};

export default DataUploader;
