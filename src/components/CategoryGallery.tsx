import Image from 'next/image';
import {useState} from 'react';
import css from './PackageOptions.module.css';

import {examples,examplePath} from '@/lib/hotel-examples';
export {examplePath};

export default function CategoryGallery({tier}:{tier:number}){
  const [current,show]=useState(0);
  const photos=examples[tier];
  return <div className={css.gallery} aria-label="Representative hotel photos">
    <div className={css.feature}>
      <Image src={examplePath(tier,current)} alt={photos[current]} fill sizes="(max-width:760px) 90vw, 710px"/>
      <button type="button" aria-label="Previous photo" onClick={()=>show((current+photos.length-1)%photos.length)}>‹</button>
      <button type="button" aria-label="Next photo" onClick={()=>show((current+1)%photos.length)}>›</button>
    </div>
    <div aria-live="polite">{current+1} / {photos.length} · {photos[current]}</div>
    <div className={css.thumbs}>{photos.map((alt,i)=><button key={i} type="button" aria-label={'Show photo '+(i+1)+' · '+alt}
      aria-pressed={current===i} onClick={()=>show(i)}>
      <Image src={examplePath(tier,i)} alt="" width={96} height={64}/>
    </button>)}</div>
  </div>;
}
