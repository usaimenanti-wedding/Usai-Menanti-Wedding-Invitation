import { createContext, useContext, type ReactNode } from "react";

/** When set, templates render a static Cover or Content view (dashboard preview). */
export type PreviewView = "cover" | "content";
export const PreviewViewContext = createContext<PreviewView | null>(null);
export const usePreviewView = () => useContext(PreviewViewContext);
export const PreviewViewChangeContext = createContext<((view: PreviewView) => void) | null>(null);
export const usePreviewViewChange = () => useContext(PreviewViewChangeContext);

export const PublicActionsContext = createContext(false);
export const usePublicActions = () => useContext(PublicActionsContext);

/** Lets a self-contained invitation place the existing server-backed guest forms in its scroll container. */
export const PublicGuestActionsContext = createContext<{ content: ReactNode; wishesEnabled: boolean; rsvpEnabled: boolean } | null>(null);
