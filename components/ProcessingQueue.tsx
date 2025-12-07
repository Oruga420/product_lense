import React from 'react';
import { GeneratedImage } from '../types';
import { CheckCircle2, Clock, AlertTriangle, Download } from 'lucide-react';

interface ProcessingQueueProps {
  queue: GeneratedImage[];
  total: number;
  completed: number;
}

export const ProcessingQueue: React.FC<ProcessingQueueProps> = ({ queue, total, completed }) => {
  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (queue.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
      {queue.map((item, idx) => (
        <div 
          key={item.rowId} 
          className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col transition-all hover:shadow-md"
        >
          {/* Image Area */}
          <div className="aspect-square w-full bg-gray-50 relative flex items-center justify-center overflow-hidden group">
            {item.status === 'completed' ? (
              <>
                <img src={item.imageUrl} alt="Generated Product" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                   <button 
                    onClick={() => downloadImage(item.imageUrl, `product-${item.rowId}.png`)}
                    className="p-2 bg-white rounded-full text-gray-900 hover:bg-gray-100 transition-colors"
                    title="Download"
                   >
                     <Download className="w-5 h-5" />
                   </button>
                   <button 
                     onClick={() => window.open(item.imageUrl, '_blank')}
                     className="p-2 bg-white rounded-full text-gray-900 hover:bg-gray-100 transition-colors"
                     title="View Full Size"
                   >
                     <CheckCircle2 className="w-5 h-5" />
                   </button>
                </div>
              </>
            ) : item.status === 'failed' ? (
              <div className="text-red-400 flex flex-col items-center p-4 text-center">
                <AlertTriangle className="w-8 h-8 mb-2" />
                <span className="text-xs">{item.error || 'Generation Failed'}</span>
              </div>
            ) : (
              <div className="flex flex-col items-center text-indigo-500 animate-pulse">
                <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-2"></div>
                <span className="text-xs font-medium uppercase tracking-wider">
                  {item.status === 'loading' ? 'Generating...' : 'Queued'}
                </span>
              </div>
            )}
            
            {/* Badge */}
            <div className="absolute top-2 right-2">
              {item.status === 'completed' && <div className="bg-green-500 text-white p-1 rounded-full"><CheckCircle2 className="w-3 h-3" /></div>}
            </div>
          </div>

          {/* Details Area */}
          <div className="p-4 flex flex-col flex-1">
            <div className="text-xs font-semibold text-gray-400 uppercase mb-1">Row #{idx + 1}</div>
            <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed mb-2 flex-grow" title={item.prompt}>
              {item.prompt}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
