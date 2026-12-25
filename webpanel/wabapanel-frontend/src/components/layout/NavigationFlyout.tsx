'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { X } from '@/components/layout/DashboardIconPacks';
import { warmNav } from '@/lib/clientDashboardCache';

export type FlyoutItem = { label: string; href: string; icon: React.ReactNode; unread: number; active: boolean };
type Position = 'left'|'right'|'bottom';
type Rect = { top:number; left:number; right:number; bottom:number };
type Geometry = { top:number; left:number; width:number; maxHeight:number };
const clamp = (n:number,min:number,max:number) => Math.max(min, Math.min(n,Math.max(min,max)));

// The panel is portaled beside the rail rather than clipped by its scroll container.
export function flyoutGeometry(anchor:Rect, rail:Rect, position:Position, w:number,h:number, contentHeight:number):Geometry {
  const gap=9, padding=10, topBoundary= Math.min(65,Math.max(padding,h-100));
  const width=Math.max(1,Math.min(292,w-padding*2));
  const bottom=position==='bottom'?Math.min(h-padding,rail.top-gap):h-padding;
  const maxHeight=Math.max(1,Math.min(480,bottom-topBoundary));
  const panelHeight=Math.min(contentHeight||maxHeight,maxHeight);
  if(position==='bottom') {
    return { width,maxHeight, left:clamp((anchor.left+anchor.right-width)/2,padding,w-width-padding), top:clamp(bottom-panelHeight,topBoundary,bottom-panelHeight) };
  }
  const desired=position==='left'?rail.right+gap:rail.left-gap-width;
  // Narrow mobile screens: overlap just enough of the rail to remain inside the viewport.
  return { width,maxHeight, left:clamp(desired,padding,w-width-padding),top:clamp(anchor.top,topBoundary,h-padding-panelHeight) };
}

export default function NavigationFlyout({anchor,position,title,items,onClose,onNavigate}: {
  anchor:HTMLElement; position:Position; title:string; items:FlyoutItem[]; onClose:(returnFocus?:boolean)=>void; onNavigate:(href:string)=>void;
}) {
  const panel=useRef<HTMLElement>(null);
  const [geometry,setGeometry]=useState<Geometry|null>(null);
  const closeRef=useRef(onClose);
  closeRef.current=onClose;
  useLayoutEffect(()=>{
    const reposition=()=>{
      if(!anchor.isConnected){closeRef.current();return;}
      const rect=anchor.getBoundingClientRect();
      const rail=position==='bottom'?document.querySelector('.dashboard-bottom-dock'):anchor.closest('.dashboard-side-rail');
      const railRect=rail?.getBoundingClientRect() || rect;
      const inner=panel.current?.scrollHeight || 350;
      setGeometry(flyoutGeometry(rect,railRect,position,window.innerWidth,window.innerHeight,inner));
    };
    const onScroll=(e:Event)=>{if(e.target instanceof Node && panel.current?.contains(e.target))return;reposition();};
    reposition();
    window.addEventListener('resize',reposition);
    window.addEventListener('scroll',onScroll,true);
    // Rail width changes can finish after the click animation.
    const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(reposition):null;
    resize?.observe(anchor);
    const rail=anchor.closest('.dashboard-side-rail');
    if(rail)resize?.observe(rail);
    return ()=>{window.removeEventListener('resize',reposition);window.removeEventListener('scroll',onScroll,true);resize?.disconnect();};
  },[anchor,position,items.length]);
  useEffect(()=>{
    const onPointer=(event:PointerEvent)=>{
      if(event.target instanceof Node && !panel.current?.contains(event.target) && !anchor.contains(event.target)) closeRef.current();
    };
    const onKey=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){event.preventDefault();event.stopPropagation();closeRef.current(true);}
    };
    document.addEventListener('pointerdown',onPointer,true);
    document.addEventListener('keydown',onKey,true);
    const frame=requestAnimationFrame(()=>panel.current?.querySelector<HTMLElement>('a')?.focus({preventScroll:true}));
    return ()=>{document.removeEventListener('pointerdown',onPointer,true);document.removeEventListener('keydown',onKey,true);cancelAnimationFrame(frame);};
  },[anchor,title]);
  return <nav ref={panel} className="crm-menu-flyout" id="workspace-menu-flyout" aria-label={title+' submenu'} data-position={position}
    style={geometry?{...geometry,visibility:'visible'}:{visibility:'hidden',width:292,maxHeight:480}}>
    <header className="crm-flyout-heading"><h2>{title}</h2><button type="button" aria-label={'Close '+title+' submenu'} onClick={()=>onClose(true)}><X className="h-4 w-4"/></button></header>
    <ul>{items.map(item=><li key={item.href}><Link href={item.href} title={item.label} onClick={()=>onNavigate(item.href)} onMouseEnter={()=>warmNav(item.href)} onFocus={()=>warmNav(item.href)} aria-current={item.active?'page':undefined}>
      <span className="crm-flyout-icon" aria-hidden="true">{item.icon}</span><span className="crm-flyout-label">{item.label}</span>
      {item.unread>0&&<span className="crm-flyout-unread" aria-label={item.unread+' unread'}>{item.unread>99?'99+':item.unread}</span>}
    </Link></li>)}</ul>
  </nav>;
}
