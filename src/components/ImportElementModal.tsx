import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FolderOpen,
  FolderSync,
  ImagePlus,
  Link2,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Unlink2,
  Upload,
  X,
  Check,
  Folder,
  Scissors,
  RotateCcw,
  FolderCog,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  addExtraFilesToVault,
  blobToDataUrl,
  canUseNativeDirectoryPicker,
  cleanElementDisplayName,
  clearLinkedFolderVault,
  deleteVaultElement,
  ElementVaultState,
  inferImageMimeType,
  isSupportedImageFile,
  linkFolderFromFileList,
  loadElementVault,
  measureImageBlob,
  putVaultElements,
  removeBackgroundFromImageBlob,
  saveLinkedFolderConfig,
  StoredElementRecord,
  syncLiveDirectoryHandle,
  tryLinkNativeDirectory,
} from '../engine/elementFolderVault';

export interface ImportedElementPayload {
  name: string;
  fileName: string;
  imageUrl: string;
  aspectRatio: number;
  bgRemoved: boolean;
}

interface ImportElementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportElementToStage: (payload: ImportedElementPayload) => void;
  onFolderStatusChange?: (linked: boolean, count: number, folderName?: string) => void;
}

export const ImportElementModal: React.FC<ImportElementModalProps> = ({
  isOpen,
  onClose,
  onImportElementToStage,
  onFolderStatusChange,
}) => {
  const { t } = useLanguage();

  const [vault, setVault] = useState<ElementVaultState>({
    config: null,
    elements: [],
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [folderPathInput, setFolderPathInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSubfolder, setActiveSubfolder] = useState<string>('__ALL__');
  const [onlyTransparent, setOnlyTransparent] = useState<boolean>(false);
  const [keepOpenAfterImport, setKeepOpenAfterImport] = useState<boolean>(false);
  const [bgTolerance, setBgTolerance] = useState<number>(42);
  const [processingBgId, setProcessingBgId] = useState<string | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState<boolean>(false);
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [isChangingPath, setIsChangingPath] = useState<boolean>(false);

  const folderPickerInputRef = useRef<HTMLInputElement | null>(null);
  const extraFilesInputRef = useRef<HTMLInputElement | null>(null);
  const directStageInputRef = useRef<HTMLInputElement | null>(null);
  const pathInputRef = useRef<HTMLInputElement | null>(null);

  // Manage object URLs for card previews cleanly without leaking memory
  const previewUrlsRef = useRef<Map<string, string>>(new Map());
  const [previewMap, setPreviewMap] = useState<Record<string, string>>({});

  const showNotice = (msg: string) => {
    setNoticeText(msg);
    window.setTimeout(() => {
      setNoticeText((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Load persisted linked folder & elements (and silently sync live handle if already permitted)
  const refreshFromIndexedDB = async (allowSilentLiveSync = false) => {
    setIsLoading(true);
    try {
      let loaded = await loadElementVault();
      if (
        allowSilentLiveSync &&
        loaded.config?.mode === 'live-handle' &&
        loaded.config.directoryHandle
      ) {
        const synced = await syncLiveDirectoryHandle(loaded.config, true);
        if (synced.ok && synced.state) {
          loaded = synced.state;
        }
      }
      setVault(loaded);
      if (loaded.config?.folderPath) {
        setFolderPathInput(loaded.config.folderPath);
      }
      onFolderStatusChange?.(
        Boolean(loaded.config),
        loaded.elements.length,
        loaded.config?.folderName
      );
      return loaded;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshFromIndexedDB(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    // Always open straight into the linked folder (collapsed Change Path panel)
    setIsChangingPath(false);
    refreshFromIndexedDB(true).then((loaded) => {
      // Only focus path input on the very first time when no folder path is set yet
      if (!loaded?.config) {
        window.setTimeout(() => {
          pathInputRef.current?.focus();
        }, 40);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Rebuild thumbnail object URLs whenever vault elements change
  useEffect(() => {
    const oldUrls = previewUrlsRef.current;
    const nextUrls = new Map<string, string>();
    const nextRecord: Record<string, string> = {};

    for (const el of vault.elements) {
      const activeBlob = el.useCutout && el.cutoutBlob ? el.cutoutBlob : el.blob;
      const cacheKey = `${el.id}::${el.useCutout ? 'cutout' : 'orig'}::${activeBlob.size}`;
      const existing = oldUrls.get(cacheKey);
      if (existing) {
        nextUrls.set(cacheKey, existing);
        nextRecord[el.id] = existing;
      } else {
        const freshUrl = URL.createObjectURL(activeBlob);
        nextUrls.set(cacheKey, freshUrl);
        nextRecord[el.id] = freshUrl;
      }
    }

    for (const [k, url] of oldUrls.entries()) {
      if (!nextUrls.has(k)) {
        URL.revokeObjectURL(url);
      }
    }

    previewUrlsRef.current = nextUrls;
    setPreviewMap(nextRecord);
  }, [vault.elements]);

  // Clean up all preview URLs on unmount
  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current.values()) {
        URL.revokeObjectURL(url);
      }
      previewUrlsRef.current.clear();
    };
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const subfolders = useMemo(() => {
    const set = new Set<string>();
    for (const el of vault.elements) {
      if (el.subfolder) set.add(el.subfolder);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [vault.elements]);

  const filteredElements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vault.elements.filter((el) => {
      if (activeSubfolder !== '__ALL__' && el.subfolder !== activeSubfolder) {
        return false;
      }
      if (onlyTransparent) {
        const isTransparentType =
          el.useCutout ||
          el.mimeType.includes('png') ||
          el.mimeType.includes('webp') ||
          el.mimeType.includes('svg');
        if (!isTransparentType) return false;
      }
      if (q) {
        return (
          el.name.toLowerCase().includes(q) ||
          el.fileName.toLowerCase().includes(q) ||
          el.subfolder.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vault.elements, activeSubfolder, onlyTransparent, searchQuery]);

  // Link a computer folder (tries native live File System Access API when top-level; synchronously opens OS folder picker inside iframes so browser never blocks user gesture!)
  const handleLinkComputerFolder = async () => {
    if (!canUseNativeDirectoryPicker()) {
      folderPickerInputRef.current?.click();
      return;
    }

    setIsSyncing(true);
    try {
      const res = await tryLinkNativeDirectory(folderPathInput);
      if (res.status === 'linked') {
        setVault(res.state);
        setFolderPathInput(res.state.config?.folderPath || '');
        setActiveSubfolder('__ALL__');
        setIsChangingPath(false);
        onFolderStatusChange?.(
          true,
          res.state.elements.length,
          res.state.config?.folderName
        );
        showNotice(
          t(
            `Folder linked: "${res.state.config?.folderName}" (${res.state.elements.length} items) — click any image below to add it to your project!`,
            `فولڈر لنک ہو گیا: "${res.state.config?.folderName}" (${res.state.elements.length} آئٹمز) — پروجیکٹ میں شامل کرنے کے لیے کسی بھی تصویر پر کلک کریں!`
          )
        );
        return;
      }
      if (res.status === 'fallback-needed') {
        folderPickerInputRef.current?.click();
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Handle OS folder picker (`webkitdirectory`)
  const handleFolderInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsSyncing(true);
    try {
      const nextState = await linkFolderFromFileList(files, folderPathInput);
      setVault(nextState);
      setFolderPathInput(nextState.config?.folderPath || '');
      setActiveSubfolder('__ALL__');
      setIsChangingPath(false);
      onFolderStatusChange?.(
        true,
        nextState.elements.length,
        nextState.config?.folderName
      );
      showNotice(
        t(
          `Folder linked: "${nextState.config?.folderName}" (${nextState.elements.length} items) — click any image below to add it to your project!`,
          `فولڈر لنک ہو گیا: "${nextState.config?.folderName}" (${nextState.elements.length} آئٹمز) — پروجیکٹ میں شامل کرنے کے لیے کسی بھی تصویر پر کلک کریں!`
        )
      );
    } finally {
      setIsSyncing(false);
      e.target.value = '';
    }
  };

  // Re-sync live folder handle (or reopen folder picker to pull new images)
  const handleSyncLinkedFolder = async () => {
    if (!vault.config) {
      handleLinkComputerFolder();
      return;
    }
    if (vault.config.mode === 'live-handle' && vault.config.directoryHandle) {
      setIsSyncing(true);
      try {
        const res = await syncLiveDirectoryHandle(vault.config);
        if (res.ok && res.state) {
          setVault(res.state);
          onFolderStatusChange?.(
            true,
            res.state.elements.length,
            res.state.config?.folderName
          );
          showNotice(
            t(
              `Synced "${res.state.config?.folderName}": ${res.state.elements.length} elements`,
              `"${res.state.config?.folderName}" سنک ہو گیا: ${res.state.elements.length} ایلیمنٹس`
            )
          );
          return;
        }
      } finally {
        setIsSyncing(false);
      }
    }
    // For synced-vault mode, open OS folder picker so newly added files in that folder sync cleanly
    folderPickerInputRef.current?.click();
  };

  // Save custom typed path label cleanly
  const handleSaveCustomPathLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = folderPathInput.trim();
    if (!vault.config) {
      // First time: pressing Enter or clicking Link opens computer folder selector right away!
      handleLinkComputerFolder();
      return;
    }
    if (!trimmed) return;
    const updatedConfig = {
      ...vault.config,
      folderPath: trimmed,
    };
    await saveLinkedFolderConfig(updatedConfig);
    setVault((prev) => ({ ...prev, config: updatedConfig }));
    setIsChangingPath(false);
    showNotice(t('Linked folder path saved.', 'لنکڈ فولڈر کا پاتھ سیو ہو گیا۔'));
  };

  // Add extra single/multiple image files into the linked vault
  const handleAddExtraImages = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsSyncing(true);
    try {
      const targetSub = activeSubfolder === '__ALL__' ? '' : activeSubfolder;
      const nextState = await addExtraFilesToVault(
        files,
        targetSub,
        folderPathInput
      );
      setVault(nextState);
      if (nextState.config?.folderPath) {
        setFolderPathInput(nextState.config.folderPath);
      }
      onFolderStatusChange?.(
        Boolean(nextState.config),
        nextState.elements.length,
        nextState.config?.folderName
      );
      showNotice(
        t(
          `Added ${files.length} image(s) to linked folder`,
          `${files.length} تصویر لنکڈ فولڈر میں شامل ہو گئی`
        )
      );
    } finally {
      setIsSyncing(false);
    }
  };

  // Toggle or run 1-Click Smart Background Removal on an element card
  const handleToggleRemoveBg = async (el: StoredElementRecord) => {
    if (processingBgId) return;

    // If cutout already exists, just toggle between Cutout and Original instantly
    if (el.cutoutBlob) {
      const updated: StoredElementRecord = {
        ...el,
        useCutout: !el.useCutout,
      };
      await putVaultElements([updated]);
      setVault((prev) => ({
        ...prev,
        elements: prev.elements.map((item) =>
          item.id === el.id ? updated : item
        ),
      }));
      return;
    }

    setProcessingBgId(el.id);
    try {
      const cutout = await removeBackgroundFromImageBlob(el.blob, bgTolerance);
      const updated: StoredElementRecord = {
        ...el,
        cutoutBlob: cutout,
        useCutout: true,
      };
      await putVaultElements([updated]);
      setVault((prev) => ({
        ...prev,
        elements: prev.elements.map((item) =>
          item.id === el.id ? updated : item
        ),
      }));
      showNotice(
        t(
          `Background removed from "${el.name}"!`,
          `"${el.name}" کا بیک گراؤنڈ صاف ہو گیا!`
        )
      );
    } finally {
      setProcessingBgId(null);
    }
  };

  // Re-run background removal with updated tolerance
  const handleRerunRemoveBg = async (el: StoredElementRecord) => {
    if (processingBgId) return;
    setProcessingBgId(el.id);
    try {
      const cutout = await removeBackgroundFromImageBlob(el.blob, bgTolerance);
      const updated: StoredElementRecord = {
        ...el,
        cutoutBlob: cutout,
        useCutout: true,
      };
      await putVaultElements([updated]);
      setVault((prev) => ({
        ...prev,
        elements: prev.elements.map((item) =>
          item.id === el.id ? updated : item
        ),
      }));
    } finally {
      setProcessingBgId(null);
    }
  };

  const handleDeleteElement = async (el: StoredElementRecord) => {
    await deleteVaultElement(el.id);
    setVault((prev) => {
      const nextElements = prev.elements.filter((item) => item.id !== el.id);
      onFolderStatusChange?.(
        Boolean(prev.config),
        nextElements.length,
        prev.config?.folderName
      );
      return { ...prev, elements: nextElements };
    });
  };

  const handleUnlinkFolder = async () => {
    await clearLinkedFolderVault();
    setVault({ config: null, elements: [] });
    setFolderPathInput('');
    setActiveSubfolder('__ALL__');
    setIsChangingPath(false);
    onFolderStatusChange?.(false, 0);
    showNotice(t('Folder path cleared.', 'فولڈر پاتھ ختم کر دیا گیا۔'));
  };

  // Directly upload 1 or more images from computer: saves to linked vault AND immediately places them on the Stage as regular elements (NOT backgrounds!)
  const handleDirectImportFilesToStage = async (files: FileList | File[]) => {
    const imageFiles = Array.from(files).filter((f) =>
      isSupportedImageFile(f.name, f.type)
    );
    if (imageFiles.length === 0) return;

    setIsSyncing(true);
    try {
      // 1. Place each chosen image straight onto the project stage as a self-contained DataURL element
      for (const file of imageFiles) {
        const mime = inferImageMimeType(file.name, file.type);
        const buf = await file.arrayBuffer();
        const safeBlob = new Blob([buf], { type: mime });
        const dims = await measureImageBlob(safeBlob);
        let stageImageUrl: string;
        try {
          stageImageUrl = await blobToDataUrl(safeBlob);
        } catch {
          stageImageUrl = URL.createObjectURL(safeBlob);
        }

        onImportElementToStage({
          name: cleanElementDisplayName(file.name),
          fileName: file.name,
          imageUrl: stageImageUrl,
          aspectRatio: dims.width > 0 && dims.height > 0 ? dims.width / dims.height : 1,
          bgRemoved: mime.includes('png') || mime.includes('webp') || mime.includes('svg'),
        });
      }

      // 2. Also persist into the linked folder vault in the background so it's reusable anytime
      const targetSub = activeSubfolder === '__ALL__' ? '' : activeSubfolder;
      const nextState = await addExtraFilesToVault(
        imageFiles,
        targetSub,
        folderPathInput
      );
      setVault(nextState);
      if (nextState.config?.folderPath) {
        setFolderPathInput(nextState.config.folderPath);
      }
      onFolderStatusChange?.(
        Boolean(nextState.config),
        nextState.elements.length,
        nextState.config?.folderName
      );

      if (!keepOpenAfterImport) {
        onClose();
      } else {
        showNotice(
          t(
            `Added ${imageFiles.length} image(s) directly to your project canvas!`,
            `${imageFiles.length} تصویر ڈائریکٹ آپ کے پروجیکٹ کینوس پر شامل ہو گئی!`
          )
        );
      }
    } finally {
      setIsSyncing(false);
    }
  };

  // Import selected element directly onto the 2D Stage & Timeline (as a regular movable/resizable image element, NEVER a background!)
  const handlePickElementForStage = async (el: StoredElementRecord) => {
    const activeBlob = el.useCutout && el.cutoutBlob ? el.cutoutBlob : el.blob;
    let stageImageUrl: string;
    try {
      // DataURL never gets revoked, never triggers iframe CORS issues, and renders instantaneously in Canvas2D + Timeline + Inspector!
      stageImageUrl = await blobToDataUrl(activeBlob);
    } catch {
      stageImageUrl = URL.createObjectURL(activeBlob);
    }

    let aspectRatio = el.width > 0 && el.height > 0 ? el.width / el.height : 1;
    if (!el.width || !el.height) {
      const dims = await measureImageBlob(activeBlob);
      aspectRatio = dims.width > 0 && dims.height > 0 ? dims.width / dims.height : 1;
    }

    onImportElementToStage({
      name: el.name,
      fileName: el.fileName,
      imageUrl: stageImageUrl,
      aspectRatio,
      bgRemoved: Boolean(el.useCutout && el.cutoutBlob),
    });

    setRecentlyAddedId(el.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === el.id ? null : prev));
    }, 1200);

    if (!keepOpenAfterImport) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Hidden OS Folder Selector (`webkitdirectory`) */}
      <input
        ref={folderPickerInputRef}
        type="file"
        multiple
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg,.gif,.bmp,.avif"
        // @ts-expect-error webkitdirectory & directory are standard Chromium/Safari folder picker attributes
        webkitdirectory=""
        directory=""
        onChange={handleFolderInputChange}
        className="hidden"
      />

      {/* Hidden Extra Individual Images Selector (adds to linked stock folder) */}
      <input
        ref={extraFilesInputRef}
        type="file"
        multiple
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg,.gif,.bmp,.avif"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleAddExtraImages(e.target.files);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Hidden Direct-to-Project Image Selector (adds directly onto Canvas Stage as a regular image element!) */}
      <input
        ref={directStageInputRef}
        type="file"
        multiple
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg,.gif,.bmp,.avif"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleDirectImportFilesToStage(e.target.files);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFiles(true);
        }}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFiles(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleAddExtraImages(e.dataTransfer.files);
          }
        }}
        className={`w-full max-w-5xl max-h-[88vh] flex flex-col rounded-xl border ${
          isDraggingFiles
            ? 'border-amber-400 ring-2 ring-amber-400/30'
            : 'border-slate-700'
        } bg-[#0B101D] shadow-2xl overflow-hidden`}
      >
        {/* Top Modal Header — Directly Shows Opened Linked Folder + Top-Right "Change Path" Option */}
        <div className="px-5 py-3.5 border-b border-slate-800 bg-[#0E1424] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-violet-500/15 border border-violet-400/35 flex items-center justify-center shrink-0">
              {vault.config ? (
                <FolderOpen className="w-4 h-4 text-violet-300" />
              ) : (
                <ImagePlus className="w-4 h-4 text-violet-300" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white truncate">
                  {vault.config
                    ? vault.config.folderName
                    : t(
                        'Import Element — Set Stock Folder Path',
                        'ایلیمنٹ امپورٹ — اسٹاک فولڈر پاتھ سیٹ کریں'
                      )}
                </h2>
                {vault.config && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[10px] font-semibold shrink-0">
                    <Link2 className="w-3 h-3" />
                    {vault.elements.length} {t('items', 'آئٹمز')}
                  </span>
                )}
              </div>
              <p
                className="text-[11px] text-slate-400 truncate font-mono"
                title={vault.config?.folderPath || ''}
              >
                {vault.config
                  ? vault.config.folderPath
                  : t(
                      'Set your folder path once — next time Import Element will open this folder directly.',
                      'اپنے فولڈر کا پاتھ صرف ایک بار سیٹ کریں — اگلی بار ڈائریکٹ یہی فولڈر کھلے گا۔'
                    )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {vault.config && (
              <>
                <button
                  type="button"
                  onClick={handleSyncLinkedFolder}
                  disabled={isSyncing}
                  title={t(
                    'Refresh folder to load newly added stock images',
                    'فولڈر میں نئی رکھی گئی تصاویر کو ری فریش کریں'
                  )}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium whitespace-nowrap cursor-pointer"
                >
                  <FolderSync
                    className={`w-3.5 h-3.5 text-emerald-400 ${
                      isSyncing ? 'animate-spin' : ''
                    }`}
                  />
                  <span className="hidden sm:inline">
                    {t('Sync', 'ری فریش')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => directStageInputRef.current?.click()}
                  title={t(
                    'Pick image(s) from your computer and add them straight onto the project canvas as elements (not background)',
                    'کمپیوٹر سے تصویر منتخب کر کے ڈائریکٹ پروجیکٹ کینوس پر ایلیمنٹ کے طور پر شامل کریں (بیک گراؤنڈ نہیں)'
                  )}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {t('+ Add Image to Project', '+ تصویر پروجیکٹ میں')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsChangingPath((prev) => {
                      const next = !prev;
                      if (next) {
                        window.setTimeout(() => {
                          pathInputRef.current?.focus();
                          pathInputRef.current?.select();
                        }, 30);
                      }
                      return next;
                    });
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    isChangingPath
                      ? 'bg-violet-500 border-violet-400 text-slate-950'
                      : 'bg-slate-900 hover:bg-slate-800 border-violet-500/45 text-violet-200 hover:text-white'
                  }`}
                >
                  <FolderCog className="w-3.5 h-3.5" />
                  <span>{t('Change Path', 'پاتھ تبدیل کریں')}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Folder Path Bar — Shown ONLY on First-Time Setup OR when user clicks "Change Path" */}
        {(!vault.config || isChangingPath) && (
          <form
            onSubmit={handleSaveCustomPathLabel}
            className="px-5 py-3 border-b border-slate-800 bg-[#0A0F1C] flex flex-wrap items-center gap-2.5 shrink-0"
          >
            <div className="flex-1 min-w-[260px] flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 focus-within:border-violet-400">
              <FolderOpen className="w-4 h-4 text-violet-400 shrink-0" />
              <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap shrink-0">
                {t('Folder Path:', 'فولڈر پاتھ:')}
              </span>
              <input
                ref={pathInputRef}
                type="text"
                value={folderPathInput}
                onChange={(e) => setFolderPathInput(e.target.value)}
                placeholder={t(
                  'Enter or select your computer folder path (e.g. D:\\MyElements)',
                  'اپنے کمپیوٹر فولڈر کا پاتھ لکھیں یا منتخب کریں (مثلاً D:\\MyElements)'
                )}
                className="flex-1 min-w-0 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none font-mono"
              />
            </div>

            <button
              type="button"
              onClick={handleLinkComputerFolder}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 disabled:opacity-60 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isSyncing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FolderOpen className="w-3.5 h-3.5" />
              )}
              <span>
                {vault.config
                  ? t('Browse New Folder', 'نیا فولڈر منتخب کریں')
                  : t('Browse & Link Folder', 'فولڈر منتخب اور لنک کریں')}
              </span>
            </button>

            {vault.config && (
              <>
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t('Save Path', 'پاتھ سیو')}
                </button>
                <button
                  type="button"
                  onClick={handleUnlinkFolder}
                  title={t('Unlink folder path', 'فولڈر ان لنک کریں')}
                  className="p-2 rounded-lg bg-slate-900 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 cursor-pointer shrink-0"
                >
                  <Unlink2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFolderPathInput(vault.config?.folderPath || '');
                    setIsChangingPath(false);
                  }}
                  className="px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs cursor-pointer shrink-0"
                >
                  {t('Cancel', 'منسوخ')}
                </button>
              </>
            )}
          </form>
        )}

        {/* Sub-Toolbar: Search, Subfolders, Transparency Filter & BG Removal Sensitivity */}
        {vault.config && vault.elements.length > 0 && (
          <div className="px-5 py-2.5 border-b border-slate-800/80 bg-[#0B101D] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-2 flex-wrap flex-1 min-w-[220px]">
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('Search elements...', 'ایلیمنٹ تلاش کریں...')}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 focus:border-violet-400 focus:outline-none text-xs text-slate-200 placeholder:text-slate-500"
                />
              </div>

              {/* Subfolder Filter Chips */}
              {subfolders.length > 0 && (
                <div className="flex items-center gap-1 overflow-x-auto max-w-md">
                  <button
                    type="button"
                    onClick={() => setActiveSubfolder('__ALL__')}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                      activeSubfolder === '__ALL__'
                        ? 'bg-violet-500 text-slate-950 font-semibold'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {t('All Folders', 'تمام فولڈرز')}
                  </button>
                  {subfolders.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setActiveSubfolder(sub)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
                        activeSubfolder === sub
                          ? 'bg-violet-500 text-slate-950 font-semibold'
                          : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      <Folder className="w-3 h-3 opacity-80" />
                      <span>{sub}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setOnlyTransparent((prev) => !prev)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                  onlyTransparent
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t('PNG / Cutouts Only', 'صرف ٹرانسپیرنٹ / کٹ آؤٹ')}
              </button>

              <div
                className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400"
                title={t(
                  'Adjust sensitivity for 1-Click Remove Background',
                  'بیک گراؤنڈ ریموو کی حساسیت سیٹ کریں'
                )}
              >
                <Scissors className="w-3 h-3 text-amber-400" />
                <span>{t('BG Cut:', 'کٹ آؤٹ:')}</span>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={bgTolerance}
                  onChange={(e) => setBgTolerance(Number(e.target.value))}
                  className="w-16 accent-amber-400 cursor-pointer"
                />
                <span className="font-mono text-[10px] text-slate-300 w-5">
                  {bgTolerance}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Notice Banner */}
        {noticeText && (
          <div className="px-5 py-2 bg-emerald-950/60 border-b border-emerald-500/30 text-emerald-200 text-xs flex items-center gap-2 shrink-0">
            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{noticeText}</span>
          </div>
        )}

        {/* Main Scrollable Content: First-Time Folder Setup OR Linked Element Grid */}
        <div className="flex-1 overflow-y-auto p-5 min-h-[300px]">
          {isLoading ? (
            <div className="h-64 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-violet-400" />
              <span className="text-xs">
                {t('Loading linked element folder...', 'لنکڈ ایلیمنٹ فولڈر لوڈ ہو رہا ہے...')}
              </span>
            </div>
          ) : !vault.config ? (
            /* One-Time First Setup Card (Only shown before a folder path is saved) */
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center px-6 py-8 rounded-xl border-2 border-dashed border-slate-700/80 bg-slate-950/50">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-400/30 flex items-center justify-center mb-4">
                <FolderOpen className="w-7 h-7 text-violet-300" />
              </div>

              <h3 className="text-base font-bold text-white mb-1.5">
                {t(
                  'Link Your Computer Stock Elements Folder (One-Time Setup)',
                  'اپنے کمپیوٹر کا اسٹاک فولڈر لنک کریں (صرف ایک بار)'
                )}
              </h3>

              <p className="text-xs text-slate-400 max-w-lg mb-5 leading-relaxed">
                {t(
                  'Choose your stock folder once. From next time onward, clicking Import Element will open this folder directly without asking again. You can always switch folders later from "Change Path" in the top corner.',
                  'اپنے کمپیوٹر کا اسٹاک فولڈر صرف ایک بار منتخب کریں۔ اس کے بعد جب بھی آپ ایلیمنٹ امپورٹ پر کلک کریں گے تو ڈائریکٹ یہی فولڈر کھلے گا۔ پاتھ بدلنے کے لیے اوپر کونے میں Change Path کا آپشن موجود رہے گا۔'
                )}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleLinkComputerFolder}
                  disabled={isSyncing}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-violet-500 hover:bg-violet-400 text-slate-950 font-bold text-xs shadow-lg shadow-violet-500/20 cursor-pointer transition-colors"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>
                    {t(
                      'Select & Link Computer Folder',
                      'کمپیوٹر فولڈر منتخب اور لنک کریں'
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => directStageInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {t('Import Image Directly to Project', 'تصویر ڈائریکٹ پروجیکٹ میں شامل کریں')}
                  </span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5 max-w-2xl w-full text-left">
                <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800">
                  <div className="text-[11px] font-semibold text-violet-300 mb-0.5">
                    {t('1. Permanent Link', '1. مستقل لنک')}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {t(
                      'Stays linked next time you open Import Element.',
                      'اگلی بار کھولنے پر بھی آپ کا فولڈر لنک رہے گا۔'
                    )}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800">
                  <div className="text-[11px] font-semibold text-emerald-300 mb-0.5">
                    {t('2. Built-in BG Remover', '2. بلٹ ان بیک گراؤنڈ ریموور')}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {t(
                      'Import transparent PNGs as-is or strip solid backgrounds in 1 click.',
                      'بغیر بیک گراؤنڈ PNGs یا سادہ تصاویر کا بیک گراؤنڈ 1 کلک میں صاف کریں۔'
                    )}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800">
                  <div className="text-[11px] font-semibold text-amber-300 mb-0.5">
                    {t('3. Animate & Save', '3. اینیمیشن اور سیو')}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {t(
                      'Move, resize, rotate, animate on timeline & save inside Project JSON.',
                      'ٹائم لائن پر اینیمیٹ کریں، سائز بدلیں اور پروجیکٹ میں سیو کریں۔'
                    )}
                  </p>
                </div>
              </div>
            </div>
          ) : vault.elements.length === 0 ? (
            /* Linked Folder Opened Directly, Currently Empty */
            <div className="h-64 flex flex-col items-center justify-center text-center px-6 py-8 rounded-xl border border-dashed border-slate-700/80 bg-slate-950/40 gap-3">
              <FolderOpen className="w-9 h-9 text-slate-500" />
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {t(
                    `"${vault.config.folderName}" is empty`,
                    `"${vault.config.folderName}" ابھی خالی ہے`
                  )}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {t(
                    'Drop PNG/JPG images here, add images, or sync your linked computer folder.',
                    'یہاں PNG/JPG تصاویر ڈریگ اینڈ ڈراپ کریں، تصاویر شامل کریں یا فولڈر ری فریش کریں۔'
                  )}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSyncLinkedFolder}
                  disabled={isSyncing}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  <FolderSync className="w-3.5 h-3.5" />
                  <span>{t('Sync Folder', 'فولڈر ری فریش')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => directStageInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t('+ Add Image to Project', '+ تصویر پروجیکٹ میں شامل کریں')}</span>
                </button>
              </div>
            </div>
          ) : filteredElements.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-slate-400 gap-2">
              <Search className="w-6 h-6 text-slate-600" />
              <p className="text-xs">
                {t(
                  'No matching elements in this filter.',
                  'اس سرچ یا فلٹر میں کوئی ایلیمنٹ نہیں ملا۔'
                )}
              </p>
            </div>
          ) : (
            /* Linked Element Stock Grid */
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredElements.map((el) => {
                const imgSrc = previewMap[el.id];
                const isProcessing = processingBgId === el.id;
                const isAdded = recentlyAddedId === el.id;
                const isCutoutActive = Boolean(el.useCutout && el.cutoutBlob);

                return (
                  <div
                    key={el.id}
                    className="group flex flex-col rounded-xl border border-slate-800 hover:border-violet-400/60 bg-slate-900/70 overflow-hidden transition-all"
                  >
                    {/* Preview Box with Transparency Checkerboard */}
                    <div
                      onClick={() => handlePickElementForStage(el)}
                      title={t(
                        'Click to import directly onto canvas',
                        'کینوس پر ڈائریکٹ امپورٹ کرنے کے لیے کلک کریں'
                      )}
                      className="relative aspect-square w-full cursor-pointer flex items-center justify-center p-2.5 overflow-hidden bg-[#141B2D]"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)',
                        backgroundSize: '14px 14px',
                        backgroundPosition: '0 0, 0 7px, 7px -7px, -7px 0',
                      }}
                    >
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={el.name}
                          className="max-w-full max-h-full object-contain transition-transform duration-150 group-hover:scale-105 select-none pointer-events-none"
                        />
                      ) : (
                        <Loader2 className="w-5 h-5 animate-spin text-slate-500" />
                      )}

                      {/* Status Badges */}
                      <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
                        {isCutoutActive && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/90 text-slate-950 text-[9px] font-bold">
                            {t('NO BG', 'بغیر BG')}
                          </span>
                        )}
                        {el.subfolder && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-950/85 border border-slate-700 text-slate-300 text-[9px] max-w-[90px] truncate">
                            {el.subfolder}
                          </span>
                        )}
                      </div>

                      {/* Remove Single Item Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteElement(el);
                        }}
                        title={t('Remove from vault', 'فہرست سے ہٹائیں')}
                        className="absolute top-1.5 right-1.5 p-1 rounded bg-slate-950/80 hover:bg-rose-600 text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>

                      {/* Added Overlay Flash */}
                      {isAdded && (
                        <div className="absolute inset-0 bg-emerald-500/25 backdrop-blur-[1px] flex items-center justify-center">
                          <div className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-bold flex items-center gap-1 shadow">
                            <Check className="w-3.5 h-3.5" />
                            <span>{t('Added!', 'شامل!')}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-2 flex flex-col gap-1.5 bg-[#0D1322] border-t border-slate-800/80">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="text-[11px] font-medium text-slate-200 truncate"
                          title={el.fileName}
                        >
                          {el.name}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500 shrink-0">
                          {el.width}×{el.height}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handlePickElementForStage(el)}
                          className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-[11px] cursor-pointer transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{t('Add to Project', 'پروجیکٹ میں شامل')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleRemoveBg(el)}
                          disabled={isProcessing}
                          title={
                            isCutoutActive
                              ? t('Switch back to original image', 'اصل تصویر واپس لائیں')
                              : t(
                                  '1-Click Remove Background (Smart Cutout)',
                                  '1 کلک میں بیک گراؤنڈ ریموو کریں'
                                )
                          }
                          className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border text-[10px] font-medium cursor-pointer transition-colors shrink-0 ${
                            isCutoutActive
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-slate-800'
                              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-violet-400 hover:text-white'
                          }`}
                        >
                          {isProcessing ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : isCutoutActive ? (
                            <RotateCcw className="w-3 h-3" />
                          ) : (
                            <Sparkles className="w-3 h-3 text-amber-400" />
                          )}
                          <span>
                            {isCutoutActive
                              ? t('Orig', 'اصل')
                              : t('No BG', 'بغیر BG')}
                          </span>
                        </button>

                        {isCutoutActive && (
                          <button
                            type="button"
                            onClick={() => handleRerunRemoveBg(el)}
                            disabled={isProcessing}
                            title={t(
                              'Re-apply BG Cut with current slider sensitivity',
                              'موجودہ کٹ آؤٹ حساسیت کے ساتھ دوبارہ صاف کریں'
                            )}
                            className="p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 cursor-pointer shrink-0"
                          >
                            <Scissors className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="px-5 py-3 border-t border-slate-800 bg-[#0E1424] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={keepOpenAfterImport}
              onChange={(e) => setKeepOpenAfterImport(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 accent-violet-500 cursor-pointer"
            />
            <span>
              {t(
                'Keep window open to import multiple elements',
                'ایک سے زیادہ ایلیمنٹس امپورٹ کرنے کے لیے ونڈو کھلا رکھیں'
              )}
            </span>
          </label>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="hidden md:inline">
              {t(
                'Tip: Drag & drop images anywhere here to add to your linked stock library.',
                'ٹپ: مزید تصاویر سیدھی یہاں ڈریگ اینڈ ڈراپ کر کے شامل کریں۔'
              )}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium cursor-pointer"
            >
              {t('Close', 'بند کریں')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
