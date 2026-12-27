'use client';
import Image from 'next/image';
import {useState,useRef} from 'react';
import type {GalleryPhoto} from '@/lib/gallery';
import viewer from './StayGallery.module.css';
import css from './Gallery.module.css';

export default function PhotoGrid({photos,title,mixedOrientation=false}:{photos:GalleryPhoto[];title:string;mixedOrientation?:boolean}){
  const dialog=useRef<HTMLDialogElement>(null);
  const touch=useRef<{x:number;y:number}|null>(null);
  const [index,setIndex]=useState<number|null>(null);
  const step=(delta:number)=>setIndex(i=>i===null?null:(i+delta+photos.length)%photos.length);
  return <>
    <div className={css.grid} data-count={photos.length} data-mixed={mixedOrientation}>
      {photos.map((photo,i)=><button type="button" key={photo.src} aria-label={'Enlarge '+photo.alt+', photo '+(i+1)}
        onClick={()=>{setIndex(i);dialog.current?.showModal()}}>
        <Image src={photo.src} alt={photo.alt} fill sizes={
          photos.length===1?'(max-width:700px) 92vw, 610px':
          photos.length===2?'(max-width:700px) 92vw, 560px':
          (mixedOrientation&&i===0?'(max-width:960px) 92vw, 520px':(i===0||(i===photos.length-1&&photos.length%2===0)?'(max-width:700px) 92vw, ':'')+
          '(max-width:960px) 46vw, 380px')
        }/>
        <span aria-hidden="true">⤢</span>
      </button>)}
    </div>
    <dialog className={viewer.viewer+' '+css.lightbox} ref={dialog} aria-label={title+' photos'}
      onClose={()=>setIndex(null)}
      onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}
      onKeyDown={e=>{
        if(e.key==='ArrowRight')step(1);
        if(e.key==='ArrowLeft')step(-1);
      }}>
      <div className={viewer.toolbar}>
        <span aria-live="polite">{index!==null&&<>{index+1} / {photos.length} · {photos[index].alt}</>}</span>
        <button type="button" aria-label="Close gallery" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      <div className={viewer.full+' '+css.stage}
        onTouchStart={e=>{const t=e.touches[0];touch.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null}}
        onTouchCancel={()=>{touch.current=null}}
        onTouchEnd={e=>{
          if(!touch.current)return;
          const t=e.changedTouches[0], dx=t.clientX-touch.current.x, dy=t.clientY-touch.current.y;
          touch.current=null;
          if(Math.abs(dx)>Math.max(45,Math.abs(dy)))step(dx<0?1:-1);
        }}>
        {index!==null&&<Image key={index} src={photos[index].src} alt={photos[index].alt} fill sizes="(max-width:1440px) 96vw, 1440px"/>}
      </div>
      {photos.length>1&&<div className={viewer.controls}>
        <button type="button" aria-label="Previous photo" onClick={()=>step(-1)}>←</button>
        <button type="button" aria-label="Next photo" onClick={()=>step(1)}>→</button>
      </div>}
    </dialog>
  </>;
}
