import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  ArrowLeftRight, 
  UploadCloud,
  FileOutput
} from 'lucide-react';
import Toolbar from './components/Toolbar';
import TreeNode from './components/TreeNode';
import { JsonValue, ViewMode, ValidationResult, Language, Theme } from './types';
import { setDeep, deleteDeep, renameKeyDeep } from './utils/jsonUtils';
import { detectAndConvert, jsonToXml, jsonToYaml } from './services/converterService';
import { t } from './utils/i18n';

const INITIAL_JSON = `
{
  "project": "NexusJSON",
  "features": [
    "Syntax Highlighting",
    "Tree View Editing",
    "Format Conversion"
  ],
  "settings": {
    "theme": "dark",
    "autoSave": true
  }
}
`;

export default function App() {
  // State
  const [jsonString, setJsonString] = useState<string>(INITIAL_JSON.trim());
  const [parsedJson, setParsedJson] = useState<JsonValue | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Text);
  const [validation, setValidation] = useState<ValidationResult>({ isValid: true });
  
  // Modals
  const [importInput, setImportInput] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'xml' | 'yaml'>('xml');
  const [exportOutput, setExportOutput] = useState('');
  
  // Theming & I18n
  const [lang, setLang] = useState<Language>('zh'); 
  const [theme, setTheme] = useState<Theme>('dark');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  
  const exportTextAreaRef = useRef<HTMLTextAreaElement>(null);
  const exportLineNumbersRef = useRef<HTMLDivElement>(null);

  // Theme Effect
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [theme]);

  // Validate JSON logic
  useEffect(() => {
    try {
      if (!jsonString.trim()) {
          setParsedJson(null);
          setValidation({ isValid: true });
          return;
      }
      const parsed = JSON.parse(jsonString);
      setParsedJson(parsed);
      setValidation({ isValid: true });
    } catch (e: any) {
      // Extract line number from error message
      let lineNum = undefined;
      if (e.message.match(/position (\d+)/)) {
        const pos = parseInt(e.message.match(/position (\d+)/)[1], 10);
        const linesToPos = jsonString.substring(0, pos).split('\n');
        lineNum = linesToPos.length;
      }
      
      setValidation({ isValid: false, error: e.message, errorLine: lineNum });
      setParsedJson(null);
    }
  }, [jsonString]);

  // Update Export output when format or parsedJson changes
  useEffect(() => {
      if (showExportModal && parsedJson) {
          if (exportFormat === 'xml') {
              setExportOutput(jsonToXml(parsedJson));
          } else {
              setExportOutput(jsonToYaml(parsedJson));
          }
      }
  }, [showExportModal, exportFormat, parsedJson]);

  // --- Handlers ---

  const handleFormat = () => {
    if (parsedJson) {
      setJsonString(JSON.stringify(parsedJson, null, 2));
    }
  };

  const handleMinify = () => {
    if (parsedJson) {
      setJsonString(JSON.stringify(parsedJson));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportConvert = () => {
      if(!importInput.trim()) return;
      try {
          const result = detectAndConvert(importInput);
          setJsonString(result);
          setShowImportModal(false);
          setImportInput('');
      } catch (e) {
          alert(t(lang, 'errorParsing'));
      }
  };

  // Sync Scroll Handlers
  const handleEditorScroll = () => {
      if (textareaRef.current && lineNumbersRef.current) {
          lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
      }
  };

  const handleExportScroll = () => {
    if (exportTextAreaRef.current && exportLineNumbersRef.current) {
      exportLineNumbersRef.current.scrollTop = exportTextAreaRef.current.scrollTop;
    }
  };

  // --- Tree View Actions ---

  const onTreeUpdate = useCallback((path: (string | number)[], newValue: JsonValue) => {
      if (!parsedJson) return;
      const updated = setDeep(parsedJson, path, newValue);
      setParsedJson(updated);
      setJsonString(JSON.stringify(updated, null, 2));
  }, [parsedJson]);

  const onTreeRename = useCallback((path: (string | number)[], newKey: string) => {
    if (!parsedJson) return;
    const updated = renameKeyDeep(parsedJson, path, newKey);
    setParsedJson(updated);
    setJsonString(JSON.stringify(updated, null, 2));
  }, [parsedJson]);

  const onTreeDelete = useCallback((path: (string | number)[]) => {
      if (!parsedJson) return;
      const updated = deleteDeep(parsedJson, path);
      setParsedJson(updated);
      setJsonString(JSON.stringify(updated, null, 2));
  }, [parsedJson]);

  const onTreeAdd = useCallback((path: (string | number)[], key: string, value: JsonValue) => {
      if (!parsedJson) return;
      const newPath = [...path, key];
      const updated = setDeep(parsedJson, newPath, value);
      setParsedJson(updated);
      setJsonString(JSON.stringify(updated, null, 2));
  }, [parsedJson]);

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-slate-200 font-sans transition-colors duration-200">
      {/* Minimized Header */}
      <header className="flex-none bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-gray-800 px-4 py-2 flex items-center justify-between shadow-sm z-20">
        <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          NexusJSON <span className="text-slate-400 dark:text-gray-500 font-normal">| {t(lang, 'subtitle')}</span>
        </h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-0">
        <Toolbar 
          validation={validation}
          viewMode={viewMode}
          setViewMode={setViewMode}
          onFormat={handleFormat}
          onMinify={handleMinify}
          onCopy={handleCopy}
          onDownload={handleDownload}
          onClear={() => setJsonString('')}
          onImport={() => setShowImportModal(true)}
          onExport={() => setShowExportModal(true)}
          lang={lang}
          setLang={setLang}
          theme={theme}
          setTheme={setTheme}
        />

        <div className="flex-1 relative min-h-0 overflow-hidden">
            {viewMode === ViewMode.Text ? (
                <div className="relative w-full h-full flex flex-row overflow-hidden bg-slate-50 dark:bg-[#0d1117]">
                   {/* Line Numbers */}
                   <div 
                      ref={lineNumbersRef}
                      className="flex-none w-12 bg-slate-100 dark:bg-gray-800 border-r border-slate-200 dark:border-gray-700 text-right pt-6 pb-6 pr-3 text-sm font-mono text-slate-400 select-none overflow-hidden leading-6"
                   >
                      {jsonString.split('\n').map((_, i) => (
                          <div key={i}>{i + 1}</div>
                      ))}
                   </div>

                   <div className="flex-1 relative h-full min-w-0">
                        {/* Error Line Highlight Background */}
                        {!validation.isValid && validation.errorLine && (
                            <div 
                                className="absolute w-full bg-red-500/10 dark:bg-red-500/20 pointer-events-none z-0 transition-all duration-75"
                                style={{
                                top: `${(validation.errorLine - 1) * 1.5 + 1.5}rem`, // 1.5rem line-height + 1.5rem padding-top (pt-6 = 1.5rem)
                                height: '1.5rem'
                                }}
                            />
                        )}
                        
                        <textarea
                            ref={textareaRef}
                            onScroll={handleEditorScroll}
                            className="absolute inset-0 w-full h-full bg-transparent text-slate-800 dark:text-gray-300 font-mono text-sm pt-6 pl-6 pb-6 pr-6 resize-none focus:outline-none leading-6 z-10 whitespace-pre border-none"
                            value={jsonString}
                            onChange={(e) => setJsonString(e.target.value)}
                            spellCheck={false}
                            placeholder="Paste JSON here..."
                        />
                   </div>
                </div>
            ) : (
                <div className="w-full h-full bg-white dark:bg-[#0d1117] overflow-auto p-6 transition-colors duration-200">
                    {parsedJson ? (
                        <TreeNode 
                            name="root"
                            value={parsedJson}
                            path={[]}
                            onUpdate={onTreeUpdate}
                            onRename={onTreeRename}
                            onDelete={onTreeDelete}
                            onAdd={onTreeAdd}
                            isLast={true}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-gray-500">
                            <ArrowLeftRight size={48} className="mb-4 opacity-20" />
                            <p>{t(lang, 'treeEmpty')}</p>
                            <button onClick={() => setViewMode(ViewMode.Text)} className="mt-4 text-blue-500 dark:text-blue-400 hover:underline">{t(lang, 'treeSwitch')}</button>
                        </div>
                    )}
                </div>
            )}
        </div>
      </main>

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
            <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-slate-200 dark:border-gray-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <UploadCloud size={20} className="text-indigo-500" />
                        <h3 className="text-md font-bold text-slate-900 dark:text-white">{t(lang, 'importTitle')}</h3>
                    </div>
                    <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 dark:text-gray-500 dark:hover:text-white">
                        <span className="text-2xl">&times;</span>
                    </button>
                </div>
                
                <div className="p-4">
                     <p className="text-xs text-slate-500 dark:text-gray-400 mb-2">{t(lang, 'importDesc')}</p>
                     <textarea 
                        className="w-full h-40 bg-slate-50 dark:bg-gray-950 border border-slate-300 dark:border-gray-800 rounded-lg p-3 text-xs font-mono text-slate-800 dark:text-gray-300 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
                        placeholder={t(lang, 'importPlaceholder')}
                        value={importInput}
                        onChange={(e) => setImportInput(e.target.value)}
                    />
                </div>

                <div className="p-4 border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900/50 flex justify-end gap-3">
                    <button onClick={() => setShowImportModal(false)} className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white">{t(lang, 'cancel')}</button>
                    <button onClick={handleImportConvert} disabled={!importInput} className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded shadow-sm disabled:opacity-50">{t(lang, 'convert')}</button>
                </div>
            </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
            <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl w-full max-w-5xl h-[85vh] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col">
                <div className="p-4 border-b border-slate-200 dark:border-gray-800 flex justify-between items-center flex-none">
                    <div className="flex items-center gap-2">
                        <FileOutput size={20} className="text-purple-500" />
                        <h3 className="text-md font-bold text-slate-900 dark:text-white">{t(lang, 'exportTitle')}</h3>
                    </div>
                    <button onClick={() => setShowExportModal(false)} className="text-slate-400 hover:text-slate-600 dark:text-gray-500 dark:hover:text-white">
                        <span className="text-2xl">&times;</span>
                    </button>
                </div>
                
                <div className="flex border-b border-slate-200 dark:border-gray-800 flex-none">
                     <button 
                        onClick={() => setExportFormat('xml')}
                        className={`px-4 py-2 text-sm font-medium ${exportFormat === 'xml' ? 'border-b-2 border-purple-500 text-purple-600 dark:text-purple-400' : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-gray-200'}`}
                     >
                         XML
                     </button>
                     <button 
                        onClick={() => setExportFormat('yaml')}
                        className={`px-4 py-2 text-sm font-medium ${exportFormat === 'yaml' ? 'border-b-2 border-purple-500 text-purple-600 dark:text-purple-400' : 'text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-gray-200'}`}
                     >
                         YAML
                     </button>
                </div>

                <div className="p-0 flex-1 flex overflow-hidden relative">
                    <div 
                        ref={exportLineNumbersRef}
                        className="flex-none w-10 bg-slate-100 dark:bg-gray-800 border-r border-slate-200 dark:border-gray-700 text-right pt-4 pb-4 pr-2 text-xs font-mono text-slate-400 select-none overflow-hidden leading-6"
                    >
                        {parsedJson ? exportOutput.split('\n').map((_, i) => (
                            <div key={i}>{i + 1}</div>
                        )) : <div>1</div>}
                    </div>
                    <textarea 
                        ref={exportTextAreaRef}
                        className="flex-1 w-full h-full bg-slate-50 dark:bg-[#0d1117] pt-4 pl-4 pb-4 pr-4 text-xs font-mono text-slate-800 dark:text-gray-300 focus:outline-none resize-none leading-6 whitespace-pre border-none"
                        value={parsedJson ? exportOutput : "Invalid JSON source"}
                        readOnly
                        onScroll={handleExportScroll}
                    />
                </div>
                
                <div className="p-4 border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-gray-900/50 flex justify-end gap-3 flex-none">
                     <button onClick={() => setShowExportModal(false)} className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-white">{t(lang, 'cancel')}</button>
                     <button onClick={() => navigator.clipboard.writeText(exportOutput)} className="px-4 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded shadow-sm">{t(lang, 'copy')}</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}