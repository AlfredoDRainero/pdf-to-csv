import React, { useState } from 'react';
import { convertPdfToCsv } from './services/geminiService';
import { fileToBase64, parseCsvToRows } from './utils/fileHelper';
import { Uploader } from './components/Uploader';
import { CsvViewer } from './components/CsvViewer';
import { ConversionState, CsvResult } from './types';
import { AlertTriangle, FileCheck, FileSpreadsheet, Wand2 } from 'lucide-react';

// VW Logo Component
const VwLogo = () => (
  <div className="relative w-11 h-11 bg-[#001E50] rounded-full border-[3px] border-white shadow-md flex flex-col items-center justify-center overflow-hidden shrink-0 hover:scale-105 transition-transform duration-300 ring-1 ring-slate-200">
    <div className="flex flex-col items-center justify-center leading-none transform translate-y-[1px]">
        <span className="font-sans font-black text-white text-[10px] tracking-widest -mb-[2px]">V</span>
        <span className="font-sans font-black text-white text-[10px] tracking-widest">W</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const [statusState, setStatusState] = useState<ConversionState>({ status: 'idle' });
  const [result, setResult] = useState<CsvResult | null>(null);

  const handleFileSelect = async (file: File) => {
    setStatusState({ status: 'uploading' });

    try {
      // 1. Convert File to Base64
      setStatusState({ status: 'processing', message: 'Leyendo archivo...' });
      const base64Data = await fileToBase64(file);

      // 2. Send to Gemini
      setStatusState({ status: 'processing', message: 'Analizando documento con IA (esto puede tardar unos segundos)...' });
      const csvContent = await convertPdfToCsv(base64Data);

      // 3. Process Result
      const rows = parseCsvToRows(csvContent);
      
      setResult({
        fileName: file.name,
        content: csvContent,
        rows: rows
      });
      setStatusState({ status: 'success' });

    } catch (error) {
      console.error(error);
      setStatusState({ 
        status: 'error', 
        message: error instanceof Error ? error.message : 'Ocurrió un error inesperado al procesar el PDF.' 
      });
    }
  };

  const handleReset = () => {
    setResult(null);
    setStatusState({ status: 'idle' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-slate-900 font-sans flex flex-col">
      
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <VwLogo />
            <div className="flex flex-col">
                <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                PDF a Excel Converter
                </h1>
                <span className="text-xs text-blue-600 font-medium tracking-wider uppercase">Herramienta Corporativa</span>
            </div>
          </div>
          <div className="hidden sm:flex items-center space-x-2 text-sm text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
            <Wand2 className="w-3.5 h-3.5 text-blue-500" />
            <span>Potenciado por IA</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Intro Text (Only show when no result) */}
        {!result && (
            <div className="text-center mb-12 animate-fade-in-up">
            <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
                Transforma Documentos a Datos
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                Herramienta de extracción de datos de alta precisión. Sube tu PDF y obtén un archivo compatible con Excel sin perder información.
            </p>
            </div>
        )}

        {/* Status Messages */}
        {statusState.status === 'processing' && (
             <div className="max-w-xl mx-auto mb-8 bg-white border border-blue-100 rounded-xl p-8 shadow-xl flex flex-col items-center text-center animate-pulse">
                <div className="relative mb-6">
                    <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 bg-white rounded-full"></div>
                    </div>
                </div>
                <h3 className="text-xl font-semibold text-slate-800">Procesando documento</h3>
                <p className="text-slate-500 mt-2 text-sm">{statusState.message}</p>
             </div>
        )}

        {statusState.status === 'error' && (
            <div className="max-w-xl mx-auto mb-8 bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-4 shadow-sm">
                <div className="bg-red-100 p-2 rounded-full">
                    <AlertTriangle className="text-red-600 w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-semibold text-red-900">Error en la conversión</h3>
                    <p className="text-red-700 text-sm mt-1 leading-relaxed">{statusState.message}</p>
                    <button 
                        onClick={handleReset} 
                        className="mt-4 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors"
                    >
                        Intentar de nuevo
                    </button>
                </div>
            </div>
        )}

        {/* Main Work Area */}
        <div className="transition-all duration-500 ease-in-out">
            {result ? (
                <CsvViewer data={result} onReset={handleReset} />
            ) : (
                <div className={`transition-opacity duration-300 ${statusState.status === 'processing' ? 'opacity-0 pointer-events-none absolute' : 'opacity-100'}`}>
                    <Uploader 
                        onFileSelect={handleFileSelect} 
                        isLoading={statusState.status === 'processing' || statusState.status === 'uploading'} 
                    />
                    
                    {/* Feature Highlights */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-5xl mx-auto">
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                                <FileCheck className="text-blue-600 w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-slate-800 mb-2">Integridad de Datos</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">Extracción fiel sin modificar ni eliminar valores del documento original.</p>
                        </div>
                         <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                                <FileSpreadsheet className="text-blue-600 w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-slate-800 mb-2">Formato Excel</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">Salida en formato CSV estructurado listo para importar en Excel.</p>
                        </div>
                         <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                                <Wand2 className="text-blue-600 w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-slate-800 mb-2">Tecnología IA</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">Procesamiento inteligente para detectar tablas complejas automáticamente.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>

      </main>

      {/* Footer - Alfredo Credit */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-400">
                © {new Date().getFullYear()} Volkswagen Group Services.
            </div>
            <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">Desarrollado por</span>
                <span className="px-3 py-1 bg-slate-100 text-slate-700 text-sm font-semibold rounded-full border border-slate-200">
                    Alfredo
                </span>
            </div>
        </div>
      </footer>

    </div>
  );
};

export default App;