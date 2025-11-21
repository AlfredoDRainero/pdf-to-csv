import React, { useState } from 'react';
import { Copy, Download, RefreshCw, FileSpreadsheet, Eye, Code } from 'lucide-react';
import { CsvResult } from '../types';
import { Button } from './Button';

interface CsvViewerProps {
  data: CsvResult;
  onReset: () => void;
}

export const CsvViewer: React.FC<CsvViewerProps> = ({ data, onReset }) => {
  const [viewMode, setViewMode] = useState<'table' | 'raw'>('table');
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.content);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([data.content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${data.fileName.replace('.pdf', '')}_converted.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in-up">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        
        {/* Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
             <div className="bg-emerald-100 p-2 rounded-lg">
                <FileSpreadsheet className="text-emerald-600 w-5 h-5" />
             </div>
             <div>
                <h3 className="font-semibold text-slate-800">Resultado de Conversión</h3>
                <p className="text-xs text-slate-500">Archivo original: {data.fileName}</p>
             </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="bg-slate-200 p-1 rounded-lg flex mr-2">
               <button 
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'table' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                title="Vista Previa Tabla"
               >
                 <Eye className="w-4 h-4" />
               </button>
               <button 
                onClick={() => setViewMode('raw')}
                className={`p-1.5 rounded-md transition-all ${viewMode === 'raw' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                title="Vista Raw CSV"
               >
                 <Code className="w-4 h-4" />
               </button>
            </div>

            <Button 
                variant="outline" 
                size="sm" 
                onClick={handleCopy} 
                icon={<Copy className="w-4 h-4" />}
            >
              {copySuccess ? '¡Copiado!' : 'Copiar CSV'}
            </Button>
            <Button 
                variant="secondary" 
                size="sm" 
                onClick={handleDownload} 
                icon={<Download className="w-4 h-4" />}
            >
              Descargar .csv
            </Button>
            <Button 
                variant="ghost" 
                size="sm" 
                onClick={onReset}
                title="Convertir otro archivo"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="relative">
            {viewMode === 'table' ? (
                <div className="overflow-x-auto custom-scrollbar max-h-[600px]">
                    <table className="min-w-full divide-y divide-slate-200">
                        <tbody className="bg-white divide-y divide-slate-200">
                            {data.rows.map((row, rowIndex) => (
                                <tr key={rowIndex} className={rowIndex === 0 ? "bg-slate-50 font-semibold text-slate-700 sticky top-0 z-10 shadow-sm" : "hover:bg-slate-50"}>
                                    {row.map((cell, cellIndex) => (
                                        <td 
                                            key={`${rowIndex}-${cellIndex}`} 
                                            className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap border-r border-slate-100 last:border-r-0"
                                        >
                                            {cell}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {data.rows.length === 0 && (
                        <div className="p-12 text-center text-slate-400">
                            No se detectaron datos tabulares claros. Intenta ver la vista RAW.
                        </div>
                    )}
                </div>
            ) : (
                <div className="bg-slate-900 p-0">
                    <textarea
                        readOnly
                        className="w-full h-[600px] p-6 bg-slate-900 text-slate-300 font-mono text-sm resize-none focus:outline-none custom-scrollbar"
                        value={data.content}
                    />
                </div>
            )}
        </div>
        
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-xs text-slate-500 flex justify-between">
            <span>Filas detectadas: ~{data.rows.length}</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span>Listo para Excel</span>
        </div>
      </div>
    </div>
  );
};
