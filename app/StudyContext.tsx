import { createContext, useContext } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { ProfilesApi } from './useProfiles';
import type { StartView } from './domain/start';
import type { StudyState, Exercise, PracticeSet, ServiceStatus, Session, Language } from './types';
export interface StudyContextValue {
  state: StudyState;
  setState: Dispatch<SetStateAction<StudyState>>;
  setting: (key: string, value: any) => void;
  // The current page in a language: the same route with or without the /en prefix.
  pathIn: (lang: Language) => string;
  updateSession: (fn: (session: Session) => Session) => void;
  saved: boolean;
  renderedAt: number;
  // The start page this browser showed last (from a cookie), for the render before hydration.
  startHint?: StartView | null;
  ready: boolean;
  api: ServiceStatus | null;
  // Marks a service unavailable at once when a call was refused (paused: re-reads
  // /api/status too, so a service that comes back is offered again; allowance: used up
  // for today, no re-read).
  refreshApi: (unavailable?: 'feedback' | 'speech', reason?: 'paused' | 'allowance') => void;
  catalogue: Exercise[];
  practiceSets: PracticeSet[];
  practiceSet?: PracticeSet;
  t: (nl: string, en: string) => string;
  name: (part: string) => string;
  itemsFor: (part: string) => Exercise[];
  go: (route: string, active?: Session, search?: string) => void;
  start: (ids: string[], mode?: string) => void;
  open: (item: Exercise) => void;
  startSet: (set: PracticeSet, restart?: boolean) => void;
  // Teacher mode: the profile in use (MAIN_PROFILE outside it) and the registry.
  profile: string;
  generation: number;
  switchProfile: (id: string) => void;
  profiles: ProfilesApi;
  // Selects a learner and opens their start page (or stays on the class page).
  switchStudent: (id: string) => boolean;
}
export const StudyContext = createContext<StudyContextValue>(null);
export const useStudyContext = () => useContext(StudyContext);
