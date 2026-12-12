'use client';
import type {ReactNode} from 'react';

export const consultationEvent='hy:consultation';
export default function QuoteLink({children,className,packageId,onOpen}:{
  children:ReactNode;className?:string;packageId?:string;onOpen?:()=>void;
}){
  return <a className={className} href="/trip-planner" aria-haspopup="dialog" onClick={e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    onOpen?.();
    window.dispatchEvent(new CustomEvent(consultationEvent,{detail:{packageId,trigger:e.currentTarget}}));
  }}>{children}</a>
}
