import React from 'react';
import { 
  Braces, 
  Copy, 
  Download, 
  Minimize2, 
  Trash2,
  CheckCircle2,
  AlertCircle,
  GitBranch,
  Code2,
  Import,
  Sun,
  Moon,
  FileOutput
} from 'lucide-react';
import { ViewMode, Language, Theme, ValidationResult } from '../types';
import { t } from '../utils/i18n';

interface ToolbarProps {
  validation: ValidationResult;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  onFormat: () => void;
  onMinify: () => void;
  onCopy: () => void;
  onDownload: () => void;
  onClear: () => void;
  onImport: () => void;
  onExport: () => void;
  lang: Language;
  setLang: (l: Language) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  validation,
  viewMode,
  setViewMode,
  onFormat,
  onMinify,
  onCopy,
  onDownload,
  onClear,
  onImport,
  onExport,
  lang,
  setLang,
  theme,
  setTheme
}) => {
  return (
    <div className="flex-none sticky top-0 z-10 bg-white/95 dark:bg-gray-900/95 backdrop-blur border-b border-slate-200 dark:border-gray-800 p-3 flex flex-wrap items-center justify-between gap-3 transition-colors duration-200 shadow-sm">
      {/* Left Status Area */}
      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md border ${
            validation.isValid 
             ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-900/50' 
             : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-900/50'
        }`}>
            {validation.isValid ? (
                <CheckCircle2 className="text-green-600 dark:text-green-500" size={16} />
            ) : (
                <AlertCircle className="text-red-600 dark:text-red-500" size={16} />
            )}
            <span className={`text-xs font-mono font-medium ${validation.isValid ? 'text-green-700 dark:text-green-500' : 'text-red-700 dark:text-red-500'}`}>
                {validation.isValid ? t(lang, 'valid') : `${t(lang, 'invalid')} (${t(lang, 'errorLine')} ${validation.errorLine})`}
            </span>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex bg-slate-100 dark:bg-gray-800 rounded-lg p-1 border border-slate-200 dark:border-gray-700">
          <button
             onClick={() => setViewMode(ViewMode.Text)}
             className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all ${viewMode === ViewMode.Text ? 'bg-white dark:bg-gray-600 text-slate-900 dark:text-white shadow' : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'}`}
          >
              <Code2 size={14} /> {t(lang, 'textMode')}
          </button>
          <button
             onClick={() => setViewMode(ViewMode.Tree)}
             disabled={!validation.isValid}
             className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${viewMode === ViewMode.Tree ? 'bg-white dark:bg-gray-600 text-slate-900 dark:text-white shadow' : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'}`}
          >
              <GitBranch size={14} /> {t(lang, 'treeMode')}
          </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1 sm:gap-2">
         <button onClick={onFormat} title={t(lang, 'format')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
             <Braces size={18} />
         </button>
         <button onClick={onMinify} title={t(lang, 'minify')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors">
             <Minimize2 size={18} />
         </button>
         <div className="w-px h-6 bg-slate-200 dark:bg-gray-700 mx-1" />
         <button onClick={onCopy} title={t(lang, 'copy')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors">
             <Copy size={18} />
         </button>
         <button onClick={onDownload} title={t(lang, 'download')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-green-500 dark:hover:text-green-400 transition-colors">
             <Download size={18} />
         </button>
         <button onClick={onImport} title={t(lang, 'import')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors">
             <Import size={18} />
         </button>
         <button onClick={onExport} title={t(lang, 'export')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-purple-500 dark:hover:text-purple-400 transition-colors">
             <FileOutput size={18} />
         </button>
         <button onClick={onClear} title={t(lang, 'clear')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">
             <Trash2 size={18} />
         </button>
         
         <div className="w-px h-6 bg-slate-200 dark:bg-gray-700 mx-1" />
         
         <button onClick={() => setLang(lang === 'en' ? 'zh' : 'en')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-indigo-500 transition-colors font-bold text-xs w-8 h-8 flex items-center justify-center">
             {lang === 'en' ? 'ZH' : 'EN'}
         </button>
         <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="p-2 hover:bg-slate-100 dark:hover:bg-gray-800 rounded text-slate-500 dark:text-gray-400 hover:text-yellow-500 transition-colors">
             {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
         </button>
      </div>
    </div>
  );
};

export default Toolbar;