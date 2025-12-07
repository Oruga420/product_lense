import React, { useState, useEffect } from 'react';
import { FileUploader } from './components/FileUploader';
import { Button } from './components/Button';
import { ProcessingQueue } from './components/ProcessingQueue';
import { generateProductImage } from './services/geminiService';
import { fileToBase64 } from './utils/fileParser';
import { ProductRow, GeneratedImage, ColumnMapping, EnvironmentStyle } from './types';
import { STYLE_DESCRIPTIONS } from './constants';
import { Sparkles, ShoppingBag, Layers, Image as ImageIcon, Wand2, RefreshCcw } from 'lucide-react';
import * as XLSX from 'xlsx';

// Ensure XLSX is available if loaded via script tag, otherwise rely on import
if (typeof window !== 'undefined' && !(window as any).XLSX) {
    (window as any).XLSX = XLSX;
}

function App() {
  const [step, setStep] = useState<number>(1);
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  
  // Configuration
  const [mapping, setMapping] = useState<ColumnMapping>({ description: '', brand: '' });
  const [selectedStyle, setSelectedStyle] = useState<EnvironmentStyle>(EnvironmentStyle.CASUAL_STUDIO);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Generation State
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Step 1: Handle File Parsed
  const handleDataParsed = (data: ProductRow[]) => {
    setRows(data);
    if (data.length > 0) {
      const cols = Object.keys(data[0]).filter(k => k !== 'id');
      setColumns(cols);
      
      // Auto-detect columns
      const descCol = cols.find(c => c.toLowerCase().includes('desc') || c.toLowerCase().includes('name') || c.toLowerCase().includes('product')) || cols[0];
      const brandCol = cols.find(c => c.toLowerCase().includes('brand') || c.toLowerCase().includes('maker')) || '';
      
      setMapping({ description: descCol, brand: brandCol });
      setStep(2);
    }
  };

  // Handle Logo Upload
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      try {
        const base64 = await fileToBase64(file);
        setLogoPreview(base64);
      } catch (err) {
        console.error("Failed to preview logo", err);
      }
    }
  };

  // Step 3: Start Generation
  const startGeneration = async () => {
    setStep(3);
    setIsGenerating(true);
    
    // Initialize queue
    const queue: GeneratedImage[] = rows.map(row => ({
      rowId: row.id,
      imageUrl: '',
      prompt: `${row[mapping.description]}${mapping.brand && row[mapping.brand] ? ` by ${row[mapping.brand]}` : ''}`,
      status: 'pending'
    }));
    
    setGeneratedImages(queue);

    // Process sequentially to manage basic rate limiting and state updates nicely
    // Note: In a production app with a backend, we'd use a job queue.
    // For frontend-only, we process one by one or in small batches.
    
    let logoBase64: string | null = null;
    if (logoFile) {
        try {
            logoBase64 = await fileToBase64(logoFile);
        } catch(e) {
            console.error("Failed to convert logo for API", e);
        }
    }

    const newImages = [...queue];

    for (let i = 0; i < newImages.length; i++) {
      const item = newImages[i];
      
      // Update status to loading
      newImages[i] = { ...item, status: 'loading' };
      setGeneratedImages([...newImages]);

      try {
        const styleDesc = STYLE_DESCRIPTIONS[selectedStyle];
        const promptText = `Showcase: ${item.prompt}. Style: ${styleDesc}. Brand context: ${mapping.brand ? rows[i][mapping.brand] : 'Generic'}.`;
        
        const imageUrl = await generateProductImage(promptText, logoBase64);
        
        newImages[i] = { ...item, status: 'completed', imageUrl };
      } catch (error: any) {
        console.error(`Failed row ${i}`, error);
        newImages[i] = { ...item, status: 'failed', error: error.message || "Generation failed" };
      }
      
      setGeneratedImages([...newImages]);
    }

    setIsGenerating(false);
  };

  const resetApp = () => {
    setStep(1);
    setRows([]);
    setGeneratedImages([]);
    setLogoFile(null);
    setLogoPreview(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-2 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
              ProductLens AI
            </h1>
          </div>
          {step > 1 && (
            <Button variant="secondary" onClick={resetApp} icon={<RefreshCcw className="w-4 h-4"/>}>
              Start Over
            </Button>
          )}
        </div>
      </header>

      <main className="flex-grow bg-[#f8fafc] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          
          {/* Progress Stepper */}
          <div className="mb-10">
            <div className="flex items-center justify-center space-x-4">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    step >= s ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {s}
                  </div>
                  {s < 3 && <div className={`w-12 h-0.5 mx-2 ${step > s ? 'bg-indigo-600' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>
            <div className="flex justify-center mt-2 space-x-12 text-xs font-medium text-gray-500 uppercase tracking-wide">
              <span>Upload</span>
              <span>Configure</span>
              <span>Generate</span>
            </div>
          </div>

          {/* STEP 1: Upload */}
          {step === 1 && (
            <div className="animate-fade-in-up">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Batch Create Product Photos</h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Upload your inventory list (CSV/Excel) and let AI generate professional, on-brand casual photography for every item in minutes.
                </p>
              </div>
              <FileUploader onDataParsed={handleDataParsed} />
            </div>
          )}

          {/* STEP 2: Configure */}
          {step === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-up">
              
              {/* Left Column: Settings */}
              <div className="lg:col-span-1 space-y-6">
                
                {/* Column Mapping */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex items-center space-x-2 mb-4">
                    <Layers className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Data Mapping</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Product Description Column
                      </label>
                      <select 
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm py-2"
                        value={mapping.description}
                        onChange={(e) => setMapping({...mapping, description: e.target.value})}
                      >
                        {columns.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Brand Name Column (Optional)
                      </label>
                      <select 
                        className="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm py-2"
                        value={mapping.brand}
                        onChange={(e) => setMapping({...mapping, brand: e.target.value})}
                      >
                         <option value="">-- None --</option>
                        {columns.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Brand Logo */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex items-center space-x-2 mb-4">
                    <ImageIcon className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Brand Assets</h3>
                  </div>
                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-gray-700">
                      Upload Logo (Optional)
                    </label>
                    <div className="flex items-center space-x-4">
                        <div className="relative w-16 h-16 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden">
                            {logoPreview ? (
                                <img src={logoPreview} alt="Logo" className="w-full h-full object-contain p-1" />
                            ) : (
                                <ShoppingBag className="w-6 h-6 text-gray-300" />
                            )}
                        </div>
                        <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="block w-full text-sm text-slate-500
                              file:mr-4 file:py-2 file:px-4
                              file:rounded-full file:border-0
                              file:text-xs file:font-semibold
                              file:bg-indigo-50 file:text-indigo-700
                              hover:file:bg-indigo-100"
                        />
                    </div>
                    <p className="text-xs text-gray-500">
                        The AI will use this logo as a visual reference to brand the scene.
                    </p>
                  </div>
                </div>

              </div>

              {/* Right Column: Style & Preview */}
              <div className="lg:col-span-2 space-y-6">
                 
                 {/* Style Selector */}
                 <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center space-x-2 mb-6">
                        <Wand2 className="w-5 h-5 text-indigo-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Visual Style</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {Object.entries(EnvironmentStyle).map(([key, value]) => (
                            <div 
                                key={key}
                                onClick={() => setSelectedStyle(value)}
                                className={`
                                    cursor-pointer rounded-lg border p-4 transition-all hover:shadow-md
                                    ${selectedStyle === value 
                                        ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' 
                                        : 'border-gray-200 hover:border-indigo-300 bg-white'}
                                `}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-gray-900">{value}</span>
                                    {selectedStyle === value && <div className="w-2 h-2 rounded-full bg-indigo-600"></div>}
                                </div>
                                <p className="text-xs text-gray-500 line-clamp-2">
                                    {STYLE_DESCRIPTIONS[value]}
                                </p>
                            </div>
                        ))}
                    </div>
                 </div>

                 {/* Action Bar */}
                 <div className="flex items-center justify-between bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                    <div className="text-sm text-gray-600">
                        Ready to process <strong>{rows.length}</strong> items.
                    </div>
                    <Button 
                        onClick={startGeneration} 
                        className="w-full sm:w-auto min-w-[200px]"
                        icon={<Sparkles className="w-4 h-4" />}
                    >
                        Generate Images
                    </Button>
                 </div>

              </div>
            </div>
          )}

          {/* STEP 3: Results */}
          {step === 3 && (
            <div className="animate-fade-in-up">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Generation Gallery</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            {isGenerating 
                                ? `Generating images... (${generatedImages.filter(i => i.status === 'completed').length}/${rows.length} completed)` 
                                : 'All processing complete.'}
                        </p>
                    </div>
                    {!isGenerating && (
                         <Button variant="outline" onClick={() => {
                             // Simple CSV export of results logic could go here
                             alert("Feature: Download all images as ZIP (Coming Soon)");
                         }}>
                             Download All
                         </Button>
                    )}
                </div>

                <ProcessingQueue 
                    queue={generatedImages} 
                    total={rows.length} 
                    completed={generatedImages.filter(i => i.status === 'completed').length} 
                />
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;