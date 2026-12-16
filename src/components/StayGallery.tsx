'use client';

import Image from 'next/image';
import {useRef,useState} from 'react';
import {businessWhatsApp} from '@/lib/business';
import QuoteLink from './QuoteLink';
import styles from './StayGallery.module.css';

import type {StayId,stays} from '@/lib/stays';

type Props = {slug:StayId; stay:(typeof stays)[StayId]};

export default function StayGallery({slug,stay}:Props){
  const {name,photos}=stay;
  const folder='/hotels/'+slug+'/';
  const chat=businessWhatsApp+'?text='+encodeURIComponent(
    `Hello HolidaysYatri, I’d like to enquire about the hotel shown in your ${name} gallery and plan a customised ${name} trip. Could you check availability and rates?`
  );
  const dialog=useRef<HTMLDialogElement>(null);
  const [index,setIndex]=useState(0);
  const current=photos[index];
  function step(change:number){
    setIndex(i=>(i+change+photos.length)%photos.length);
  }
  return <section className={styles.stay} id={slug+'-stay'} aria-labelledby="stay-title">
    <div className="eyebrow">Stay in {name}</div>
    <h2 id="stay-title">{stay.title}</h2>
    <p>{stay.description}</p>
    <div className={styles.gallery}>
      {photos.map((photo,i)=><button key={photo.file} type="button" aria-haspopup="dialog"
        aria-label={'Enlarge '+photo.title} onClick={()=>{setIndex(i);dialog.current?.showModal()}}>
        <Image src={folder+photo.file+'.webp'} alt={photo.alt} fill
          sizes={i===0?'(max-width: 700px) 94vw, (max-width: 1300px) 54vw, 690px':
            '(max-width: 700px) 30vw, '+(i===3?'44vw':'22vw')}/>
        <span>{photo.title}</span>
      </button>)}
    </div>
    <ul className={styles.highlights} aria-label="Stay highlights">
      {stay.highlights.map(text=><li key={text}>{text}</li>)}
    </ul>
    <div className={styles.cta}>
      <div><h3>Planning Your Stay in {name}?</h3>
        <p>{stay.enquiry}</p>
        <small>Room type, views and availability depend on your dates and must be confirmed.</small>
      </div>
      <div className={styles.actions}>
        <a href={chat} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp ↗</a>
        <QuoteLink>Request a Quote →</QuoteLink>
      </div>
    </div>
    <dialog className={styles.viewer} ref={dialog} aria-label={name+' hotel photos'}
      onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}
      onKeyDown={e=>{
        if(e.key==='ArrowRight')step(1);
        if(e.key==='ArrowLeft')step(-1);
      }}>
      <div className={styles.toolbar}>
        <span aria-live="polite">{index+1} / {photos.length} · {current.title}</span>
        <button type="button" aria-label="Close gallery" onClick={()=>dialog.current?.close()}>×</button>
      </div>
      <div className={styles.full}>
        <Image key={current.file} src={folder+current.file+'.webp'} alt={current.alt} fill sizes="(max-width: 1500px) 96vw, 1440px"/>
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous photo" onClick={()=>step(-1)}>←</button>
        <button type="button" aria-label="Next photo" onClick={()=>step(1)}>→</button>
      </div>
    </dialog>
  </section>
}
