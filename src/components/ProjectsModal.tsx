import React, { useRef, useState } from 'react';
import {
  Check,
  Clock,
  CopyPlus,
  Download,
  FileJson,
  Film,
  FolderOpen,
  Layers,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SavedProjectSummary } from '../lib/localProjectsDb';

export type { SavedProjectSummary };

interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectName: string;
  onChangeProjectName: (name: string) => void;
  activeProjectId: string | null;
  autoSaveEnabled: boolean;
  onToggleAutoSave: (enabled: boolean) => void;
  isSaving: boolean;
  lastSavedAt: string | null;
  savedProjects: SavedProjectSummary[];
  isLoadingProjects: boolean;
  projectError: string | null;
  onSaveProject: (mode: 'update-or-create' | 'save-as-new') => Promise<void>;
  onOpenSavedProject: (projectId: string) => Promise<void>;
  onDeleteSavedProject: (projectId: string) => Promise<void>;
  onDownloadSavedProjectJson: (projectId: string) => Promise<void>;
  onDownloadJsonFile: () => Promise<void>;
  onImportJsonFile: (file: File) => Promise<void>;
  onStartNewBlankProject: () => void;
}

export const ProjectsModal: React.FC<ProjectsModalProps> = ({
  isOpen,
  onClose,
  projectName,
  onChangeProjectName,
  activeProjectId,
  autoSaveEnabled,
  onToggleAutoSave,
  isSaving,
  lastSavedAt,
  savedProjects,
  isLoadingProjects,
  projectError,
  onSaveProject,
  onOpenSavedProject,
  onDeleteSavedProject,
  onDownloadSavedProjectJson,
  onDownloadJsonFile,
  onImportJsonFile,
  onStartNewBlankProject,
}) => {
  const { t } = useLanguage();
  const jsonFileInputRef = useRef<HTMLInputElement | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] rounded-xl border border-slate-700 bg-[#0A0F1C] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={jsonFileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) {
              await onImportJsonFile(f);
            }
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 bg-[#0D1322] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileJson className="w-4 h-4 text-amber-400 shrink-0" />
            <h2 className="text-sm font-semibold text-white truncate">
              {t('My Projects & JSON Workspace', 'میرے پروجیکٹس اور JSON ورک اسپیس')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            title={t('Close', 'بند کریں')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Section 1: Active Project Quick Save + JSON File Export/Import */}
          <div className="rounded-lg bg-[#0D1322] border border-slate-800 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-semibold text-white">
                {t('Current Project', 'موجودہ پروجیکٹ')}
              </span>
              {lastSavedAt && (
                <span className="text-[11px] text-emerald-300 font-mono tabular-nums flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span>
                    {t('Saved', 'محفوظ')}: {formatTimestamp(lastSavedAt)}
                  </span>
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={projectName}
                onChange={(e) => onChangeProjectName(e.target.value)}
                placeholder={t(
                  'Enter project name...',
                  'پروجیکٹ کا نام لکھیں...'
                )}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                disabled={isSaving}
                onClick={() => onSaveProject('update-or-create')}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>
                  {activeProjectId
                    ? t('Save Project', 'پروجیکٹ سیو کریں')
                    : t('Save Project', 'پروجیکٹ سیو کریں')}
                </span>
              </button>
              {activeProjectId && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => onSaveProject('save-as-new')}
                  className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <CopyPlus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t('Save As Copy', 'نئی کاپی سیو کریں')}</span>
                </button>
              )}
            </div>

            {/* Direct JSON File Download / Open + New Blank + Auto-Save Toggle */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={onDownloadJsonFile}
                  className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/35 border border-sky-500/40 text-sky-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('Download JSON (.json)', 'JSON فائل ڈاؤن لوڈ کریں')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => jsonFileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('Open JSON File', 'JSON فائل اوپن کریں')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onStartNewBlankProject();
                    onClose();
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t('New Blank Project', 'نیا خالی پروجیکٹ')}</span>
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSaveEnabled}
                  onChange={(e) => onToggleAutoSave(e.target.checked)}
                  className="accent-emerald-400 w-3.5 h-3.5 cursor-pointer"
                />
                <span>{t('Auto-Save Progress', 'کام خودکار سیو کریں')}</span>
              </label>
            </div>
          </div>

          {projectError && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
              {projectError}
            </div>
          )}

          {/* Section 2: Canva-Style Saved Projects Grid */}
          <div className="rounded-lg bg-[#0D1322] border border-slate-800 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {t('Saved Projects', 'محفوظ پروجیکٹس')} ({savedProjects.length})
                </span>
              </span>
              <span className="text-[11px] text-slate-400">
                {t(
                  'Click any project to resume right where you left off',
                  'کسی بھی پروجیکٹ پر کلک کریں اور بالکل وہیں سے کام جاری رکھیں'
                )}
              </span>
            </div>

            {isLoadingProjects && savedProjects.length === 0 ? (
              <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>{t('Loading projects...', 'پروجیکٹس لوڈ ہو رہے ہیں...')}</span>
              </div>
            ) : savedProjects.length === 0 ? (
              <div className="py-10 px-4 rounded-lg bg-slate-950/70 border border-dashed border-slate-800 text-center space-y-2">
                <p className="text-xs text-slate-300">
                  {t(
                    'No saved projects yet. Click "Save Project" above and your complete timeline will be stored right here.',
                    'ابھی کوئی پروجیکٹ سیو نہیں ہے۔ اوپر "پروجیکٹ سیو کریں" پر کلک کریں تو آپ کی پوری ٹائم لائن یہیں محفوظ ہو جائے گی۔'
                  )}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedProjects.map((proj) => {
                  const isCurrent = proj.id === activeProjectId;
                  const isOpening = openingId === proj.id;
                  const isDeleting = deletingId === proj.id;

                  return (
                    <div
                      key={proj.id}
                      className={`rounded-lg border overflow-hidden flex flex-col transition-colors ${
                        isCurrent
                          ? 'bg-amber-500/10 border-amber-400/60'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {/* Thumbnail Preview (Canva-style visual card header) */}
                      <button
                        type="button"
                        disabled={isOpening || isDeleting}
                        onClick={async () => {
                          setOpeningId(proj.id);
                          try {
                            await onOpenSavedProject(proj.id);
                            onClose();
                          } finally {
                            setOpeningId(null);
                          }
                        }}
                        className="relative h-28 w-full bg-[#070B14] border-b border-slate-800/80 flex items-center justify-center overflow-hidden group cursor-pointer text-left"
                      >
                        {proj.thumbnailDataUrl ? (
                          <img
                            src={proj.thumbnailDataUrl}
                            alt={proj.title}
                            className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 text-slate-600">
                            <Film className="w-7 h-7" />
                            <span className="text-[11px] font-mono">
                              {proj.aspectRatio}
                            </span>
                          </div>
                        )}
                        <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-slate-950/85 border border-slate-700 text-[10px] font-mono text-slate-200">
                          {proj.aspectRatio}
                        </span>
                        {isCurrent && (
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-bold">
                            {t('Active', 'موجودہ')}
                          </span>
                        )}
                      </button>

                      {/* Card Details + Actions */}
                      <div className="p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {proj.title}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums flex-wrap">
                            <span className="inline-flex items-center gap-1">
                              <Layers className="w-3 h-3 text-sky-400" />
                              {proj.itemCount}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-emerald-400" />
                              {proj.durationSec.toFixed(1)}s
                            </span>
                            <span className="text-slate-500 font-sans">
                              {formatTimestamp(proj.updatedAt)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={isOpening || isDeleting}
                            onClick={async () => {
                              setOpeningId(proj.id);
                              try {
                                await onOpenSavedProject(proj.id);
                                onClose();
                              } finally {
                                setOpeningId(null);
                              }
                            }}
                            className="px-2.5 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            {isOpening ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <FolderOpen className="w-3.5 h-3.5" />
                            )}
                            <span>{t('Open', 'اوپن')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDownloadSavedProjectJson(proj.id)}
                            className="p-1.5 rounded bg-slate-900 hover:bg-sky-600 text-slate-400 hover:text-white cursor-pointer"
                            title={t('Download JSON', 'JSON ڈاؤن لوڈ کریں')}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isOpening || isDeleting}
                            onClick={async () => {
                              setDeletingId(proj.id);
                              try {
                                await onDeleteSavedProject(proj.id);
                              } finally {
                                setDeletingId(null);
                              }
                            }}
                            className="p-1.5 rounded bg-slate-900 hover:bg-rose-600 text-slate-400 hover:text-white cursor-pointer"
                            title={t('Delete Project', 'پروجیکٹ حذف کریں')}
                          >
                            {isDeleting ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
