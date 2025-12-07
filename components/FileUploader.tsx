import React, { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, FileType } from 'lucide-react';
import { parseFile } from '../utils/fileParser';
import { ProductRow } from '../types';

interface FileUploaderProps {
  onDataParsed: (data: ProductRow[]) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onDataParsed }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setIsLoading(true);
    
    // Basic validation
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv', // .csv
      'application/csv'
    ];
    
    if (!validTypes.includes(file.type) && !file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
      setError("Please upload a valid Excel (.xlsx) or CSV file.");
      setIsLoading(false);
      return;
    }

    try {
      const data = await parseFile(file);
      if (data.length === 0) {
        setError("The file appears to be empty.");
      } else {
        onDataParsed(data);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to parse file. Please ensure it's a valid CSV or Excel file.");
    } finally {
      setIsLoading(false);
    }
  }, [onDataParsed]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div 
        className={`relative border-2 border-dashed rounded-xl p-10 transition-colors text-center cursor-pointer
          ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-gray-400 bg-white'}
          ${error ? 'border-red-300 bg-red-50' : ''}
        `}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => document.getElementById('fileInput')?.click()}
      >
        <input 
          type="file" 
          id="fileInput" 
          className="hidden" 
          accept=".csv,.xlsx,.xls" 
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-4 bg-indigo-100 rounded-full">
            {isLoading ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            ) : (
              <Upload className="w-8 h-8 text-indigo-600" />
            )}
          </div>
          
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-gray-900">
              {isLoading ? 'Processing file...' : 'Upload your product list'}
            </h3>
            <p className="text-sm text-gray-500">
              Drag & drop Excel or CSV files here
            </p>
          </div>

          <div className="flex gap-4 text-xs text-gray-400 mt-4">
            <span className="flex items-center"><FileSpreadsheet className="w-3 h-3 mr-1" /> .XLSX</span>
            <span className="flex items-center"><FileType className="w-3 h-3 mr-1" /> .CSV</span>
          </div>
        </div>

        {error && (
          <div className="absolute bottom-4 left-0 right-0 mx-auto w-max max-w-[90%] flex items-center justify-center text-red-600 text-sm bg-red-50 px-3 py-1 rounded-full border border-red-100">
            <AlertCircle className="w-4 h-4 mr-2" />
            {error}
          </div>
        )}
      </div>
      
      <div className="mt-4 text-center text-xs text-gray-400">
        Tip: Google Sheets? File &gt; Download &gt; Comma Separated Values (.csv)
      </div>
    </div>
  );
};
