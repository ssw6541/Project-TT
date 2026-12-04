'use client';
import { createContext, useContext, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AppShell } from './app-shell';
import type { Locale } from '@/lib/prototype';

type Mode = 'single' | 'deck';
const ModeContext = createContext<{mode:Mode; setMode:(mode:Mode)=>void}>({mode:'single',setMode:()=>{}});
export const useWorkspaceMode = () => useContext(ModeContext);
const modeLabels:Record<Locale,[string,string]>={ko:['단일 보기','덱 보기'],ja:['シングル','デッキ'],en:['Single','Deck']};
export function AppFrame({locale,children}:{locale:Locale;children:React.ReactNode}) {
 const path=usePathname();const section=path.split('/')[2]||'';const [mode,setMode]=useState<Mode>('single');
 if(!section) return <>{children}</>;
 const labels=modeLabels[locale];
 const actions=section==='x'?<div className="workspace-modes"><button aria-pressed={mode==='single'} onClick={()=>setMode('single')}>{labels[0]}</button><button aria-pressed={mode==='deck'} onClick={()=>setMode('deck')}>{labels[1]}</button></div>:undefined;
 return <ModeContext.Provider value={{mode,setMode}}><AppShell locale={locale} section={section} deck={section==='x'&&mode==='deck'} actions={actions}>{children}</AppShell></ModeContext.Provider>;
}
