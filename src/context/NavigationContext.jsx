import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export const LABEL_DURATION = 0.4;
export const LABEL_ENTER_DELAY = 0.5;
export const LEAVE_MS = 900;

const ExitContext = createContext(null);
const ProjectTransitionContext = createContext(null);

export function getHashPath() {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/') return '/';
  return raw.startsWith('/') ? raw : `/${raw}`;
}

export function isHomeRoute(pathname = getHashPath()) {
  return pathname === '/';
}

export function PageExitProvider({ children }) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const onHashOrPop = () => setIsExiting(false);
    window.addEventListener('popstate', onHashOrPop);
    window.addEventListener('hashchange', onHashOrPop);
    return () => {
      window.removeEventListener('popstate', onHashOrPop);
      window.removeEventListener('hashchange', onHashOrPop);
    };
  }, []);

  const startExit = useCallback(() => setIsExiting(true), []);

  return (
    <ExitContext.Provider value={{ isExiting, startExit }}>
      <div
        style={{
          opacity: isExiting ? 0 : 1,
          transition: 'opacity 0.4s ease-in-out',
        }}
      >
        {children}
      </div>
    </ExitContext.Provider>
  );
}

export function useExit() {
  const ctx = useContext(ExitContext);
  if (!ctx) throw new Error('useExit must be used within a PageExitProvider');
  return ctx;
}

export function ProjectTransitionProvider({ children }) {
  const [entered, setEntered] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const startLeave = useCallback(() => setIsLeaving(true), []);

  return (
    <ProjectTransitionContext.Provider value={{ isLeaving, startLeave }}>
      <div
        style={{
          opacity: entered && !isLeaving ? 1 : 0,
          transition: `opacity 0.4s ease-in-out ${isLeaving ? '0.5s' : '0s'}`,
        }}
      >
        {children}
      </div>
    </ProjectTransitionContext.Provider>
  );
}

export function useOptionalProjectTransition() {
  return useContext(ProjectTransitionContext);
}

export function useProjectTransition() {
  const ctx = useContext(ProjectTransitionContext);
  if (!ctx) throw new Error('useProjectTransition must be used within a ProjectTransitionProvider');
  return ctx;
}
