'use client';
import { useCallback, useEffect, useState } from 'react';

export type NavigationPosition = 'left' | 'right' | 'bottom';
const EVENT = 'codiic-dashboard-navigation';
export const normalizeNavigationPosition = (value: unknown): NavigationPosition =>
  value === 'right' || value === 'bottom' ? value : 'left';

/** User-scoped browser preference shared by the picker and navigation shell. */
export function useDashboardNavigation(userId?: string) {
  const storageKey = 'codiic.dashboard.theme.' + (userId || 'local') + '.navigation';
  const [position,setPosition] = useState<NavigationPosition>('left');
  useEffect(()=>{
    try { setPosition(normalizeNavigationPosition(localStorage.getItem(storageKey))); }
    catch { setPosition('left'); }
    const sync=(event:Event)=>{
      const detail=(event as CustomEvent<{key:string;position:NavigationPosition}>).detail;
      if(detail?.key===storageKey)setPosition(normalizeNavigationPosition(detail.position));
    };
    const storage=(event:StorageEvent)=>{
      if(event.key===storageKey)setPosition(normalizeNavigationPosition(event.newValue));
    };
    window.addEventListener(EVENT,sync);
    window.addEventListener('storage',storage);
    return ()=>{window.removeEventListener(EVENT,sync);window.removeEventListener('storage',storage);};
  },[storageKey]);
  const choose=useCallback((next:NavigationPosition)=>{
    setPosition(next);
    try{localStorage.setItem(storageKey,next);}catch{/* session preference */}
    window.dispatchEvent(new CustomEvent(EVENT,{detail:{key:storageKey,position:next}}));
  },[storageKey]);
  return [position,choose] as const;
}
