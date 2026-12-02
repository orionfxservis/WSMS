import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SiteContent } from '../types/siteContent';
import {
  DEFAULT_SITE_CONTENT,
  SITE_CONTENT_EVENT,
  SITE_CONTENT_STORAGE_KEY,
  loadSiteContent,
  saveSiteContent,
  resetSiteContent as resetStoredSiteContent,
} from '../data/defaultSiteContent';

interface SiteContentContextValue {
  content: SiteContent;
  updateContent: (next: SiteContent) => void;
  setPreviewContent: (draft: SiteContent | null) => void;
  resetContent: () => void;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  updateContent: () => {},
  setPreviewContent: () => {},
  resetContent: () => {},
});

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedContent, setSavedContent] = useState<SiteContent>(() => loadSiteContent());
  const [previewDraft, setPreviewDraft] = useState<SiteContent | null>(null);

  const activeContent = previewDraft ?? savedContent;

  // Sync across tabs and within same tab
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === SITE_CONTENT_STORAGE_KEY) {
        setSavedContent(loadSiteContent());
      }
    };
    const handleCustomEvent = (e: Event) => {
      const detail = (e as CustomEvent<SiteContent>).detail;
      if (detail) {
        setSavedContent(detail);
      } else {
        setSavedContent(loadSiteContent());
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(SITE_CONTENT_EVENT, handleCustomEvent);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SITE_CONTENT_EVENT, handleCustomEvent);
    };
  }, []);

  // Apply live theme CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--header-bg', activeContent.theme.headerBg);
    root.style.setProperty('--brand', activeContent.theme.brandColor);
    root.style.setProperty('--bg', activeContent.theme.pageBg);
  }, [activeContent.theme]);

  const updateContent = useCallback((next: SiteContent) => {
    setSavedContent(next);
    saveSiteContent(next);
  }, []);

  const resetContent = useCallback(() => {
    const defaults = resetStoredSiteContent();
    setSavedContent(defaults);
    setPreviewDraft(null);
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
        content: activeContent,
        updateContent,
        setPreviewContent: setPreviewDraft,
        resetContent,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent() {
  return useContext(SiteContentContext);
}
