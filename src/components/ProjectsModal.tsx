import React, { useRef, useState } from 'react';
import {
  Check,
  Clock,
  Cloud,
  Download,
  FileJson,
  FolderOpen,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export interface SavedProjectSummary {
  id: string;
  title: string;
  aspectRatio: string;
  itemCount: number;
  durationSec: number;
  createdAt: string;
  updatedAt: string;
}

interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectName: string;
  onChangeProjectName: (name: string) => void;
  activeCloudProjectId: string | null;
  autoSaveEnabled: boolean;
  onToggleAutoSave: (enabled: boolean) => void;
  isSaving: boolean;
  lastSavedAt: string | null;
  savedProjects: SavedProjectSummary[];
  isLoadingProjects: boolean;
  projectError: string | null;
  onSaveProject: (mode: 'update-or-create' | 'save-as-new') => Promise<void>;
  onOpenCloudProject: (projectId: string) => Promise<void>;
  onDeleteCloudProject: (projectId: string) => Promise<void>;
  onRefreshProjects: () => Promise<void>;
  onDownloadJsonFile: () => Promise<void>;
  onImportJsonFile: (file: File) => Promise<void>;
  onStartNewBlankProject: () => void;
}

export const ProjectsModal: React.FC<ProjectsModalProps> = ({
  isOpen,
  onClose,
  projectName,
  onChangeProjectName,
  activeCloudProjectId,
  autoSaveEnabled,
  onToggleAutoSave,
  isSaving,
  lastSavedAt,
  savedProjects,
  isLoadingProjects,
  projectError,
  onSaveProject,
  onOpenCloudProject,
  onDeleteCloudProject,
  onRefreshProjects,
  onDownloadJsonFile,
  onImportJsonFile,
  onStartNewBlankProject,
}) => {
  const { t } = useLanguage();
  const {
    user,
    isLoadingAuth,
    isSubmittingAuth,
    authError,
    clearAuthError,
    signInWithEmail,
    signUpWithEmail,
    signOutUser,
  } = useAuth();
  const jsonFileInputRef = useRef<HTMLInputElement | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [nameInput, setNameInput] = useState<string>('');

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'signup') {
      await signUpWithEmail(emailInput, passwordInput, nameInput);
    } else {
      await signInWithEmail(emailInput, passwordInput);
    }
  };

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
        className="w-full max-w-3xl max-h-[86vh] rounded-xl border border-slate-700 bg-[#0A0F1C] shadow-2xl flex flex-col overflow-hidden"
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
              {t('Saved Projects & JSON Workspace', 'سیو پروجیکٹس اور JSON ورک اسپیس')}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-300">
                <span className="truncate max-w-[160px]">
                  {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="text-slate-400 hover:text-rose-300 cursor-pointer"
                  title={t('Sign Out', 'سائن آؤٹ')}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title={t('Close', 'بند کریں')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Section 1: Current Active Project Save + JSON File Export/Import */}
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
              {user && (
                <>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onSaveProject('update-or-create')}
                    className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {activeCloudProjectId
                        ? t('Save Changes', 'تبدیلیاں سیو کریں')
                        : t('Save to Supabase', 'Supabase میں سیو کریں')}
                    </span>
                  </button>
                  {activeCloudProjectId && (
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => onSaveProject('save-as-new')}
                      className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{t('Save As New', 'نیا پروجیکٹ سیو کریں')}</span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Direct JSON File Download / Open + Auto-Save Toggle */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={onDownloadJsonFile}
                  className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/35 border border-sky-500/40 text-sky-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('Save JSON File (.json)', 'اپنی JSON فائل سیو کریں')}</span>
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
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  {t('New Blank Project', 'نیا خالی پروجیکٹ')}
                </button>
              </div>

              {user && (
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoSaveEnabled}
                    onChange={(e) => onToggleAutoSave(e.target.checked)}
                    className="accent-emerald-400 w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>
                    {t('Auto-Save Progress', 'کام خودکار سیو کریں')}
                  </span>
                </label>
              )}
            </div>
          </div>

          {/* Section 2: Supabase Saved Projects List */}
          <div className="rounded-lg bg-[#0D1322] border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {t('Supabase Saved Projects', 'Supabase میں محفوظ پروجیکٹس')}
                </span>
              </span>
              {user && (
                <button
                  type="button"
                  onClick={onRefreshProjects}
                  disabled={isLoadingProjects}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-300 flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${isLoadingProjects ? 'animate-spin' : ''}`}
                  />
                  <span>{t('Refresh', 'ریفریش')}</span>
                </button>
              )}
            </div>

            {(authError || projectError) && (
              <div className="px-3 py-2 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                {projectError || authError}
              </div>
            )}

            {isLoadingAuth ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>{t('Checking account...', 'اکاؤنٹ چیک ہو رہا ہے...')}</span>
              </div>
            ) : !user ? (
              <div className="p-4 rounded-lg bg-slate-950/80 border border-slate-800 space-y-3.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {t(
                      'Sign in to your Supabase account to save your complete JSON project and resume right where you left off.',
                      'اپنے Supabase اکاؤنٹ میں سائن ان کریں تاکہ آپ کا پورا پروجیکٹ JSON فارمیٹ میں محفوظ رہے اور وہیں سے شروع ہو جہاں چھوڑا تھا۔'
                    )}
                  </p>
                  <div className="flex items-center p-0.5 rounded-md bg-slate-900 border border-slate-800 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signin');
                        clearAuthError();
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                        authMode === 'signin'
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {t('Sign In', 'سائن ان')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        clearAuthError();
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer transition-colors ${
                        authMode === 'signup'
                          ? 'bg-amber-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {t('Create Account', 'نیا اکاؤنٹ')}
                    </button>
                  </div>
                </div>

                <form
                  onSubmit={handleAuthSubmit}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  {authMode === 'signup' && (
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder={t('Your name (optional)', 'آپ کا نام (اختیاری)')}
                      className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  )}
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder={t('Email address', 'ای میل ایڈریس')}
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    autoComplete={
                      authMode === 'signup' ? 'new-password' : 'current-password'
                    }
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={t('Password (min 8 chars)', 'پاس ورڈ (کم از کم 8 حروف)')}
                    className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <div className="sm:col-span-2 flex items-center justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingAuth}
                      className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 cursor-pointer"
                    >
                      {isSubmittingAuth ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : authMode === 'signup' ? (
                        <UserPlus className="w-3.5 h-3.5" />
                      ) : (
                        <LogIn className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {authMode === 'signup'
                          ? t('Create Supabase Account', 'Supabase اکاؤنٹ بنائیں')
                          : t('Sign In to Supabase', 'Supabase میں سائن ان کریں')}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            ) : isLoadingProjects && savedProjects.length === 0 ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>
                  {t('Loading your projects...', 'آپ کے پروجیکٹس لوڈ ہو رہے ہیں...')}
                </span>
              </div>
            ) : savedProjects.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                {t(
                  'No Supabase projects saved yet. Click "Save to Supabase" above to store your current timeline.',
                  'ابھی Supabase میں کوئی پروجیکٹ سیو نہیں ہے۔ موجودہ ٹائم لائن محفوظ کرنے کے لیے اوپر "Supabase میں سیو کریں" پر کلک کریں۔'
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {savedProjects.map((proj) => {
                  const isCurrent = proj.id === activeCloudProjectId;
                  const isOpening = openingId === proj.id;
                  const isDeleting = deletingId === proj.id;
                  return (
                    <div
                      key={proj.id}
                      className={`px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 transition-colors ${
                        isCurrent
                          ? 'bg-amber-500/10 border-amber-400/60'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white truncate">
                            {proj.title}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-medium text-amber-300 shrink-0">
                              · {t('Active', 'موجودہ')}
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2.5 text-[11px] text-slate-400 font-mono tabular-nums flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            <Layers className="w-3 h-3 text-sky-400" />
                            {proj.itemCount} {t('items', 'اشیاء')}
                          </span>
                          <span>{proj.aspectRatio}</span>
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
                              await onOpenCloudProject(proj.id);
                              onClose();
                            } finally {
                              setOpeningId(null);
                            }
                          }}
                          className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          {isOpening ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <FolderOpen className="w-3.5 h-3.5" />
                          )}
                          <span>{t('Open', 'اوپن کریں')}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isOpening || isDeleting}
                          onClick={async () => {
                            setDeletingId(proj.id);
                            try {
                              await onDeleteCloudProject(proj.id);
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
