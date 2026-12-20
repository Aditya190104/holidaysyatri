import Image from 'next/image';
import {useState} from 'react';
import css from './PackageOptions.module.css';

const examples=[
  ['Wood-panelled bedroom','Bedroom with wardrobe and mirror','Balcony overlooking snowy mountains','Bedroom with sofa and wardrobe','Bedroom with wooden chairs','Balcony facing a hillside','Bedroom with window seating'],
  ['Bedroom with teal bedding','Dining room with yellow seating','Bathroom with shower','Bedroom with folded towels','Hotel exterior with balconies','Bedroom with patterned red cushions','Snowy courtyard and chairs','Snowy courtyard and chairs'],
  ['Rooftop seating overlooking mountains','Bedroom with large windows','Bedroom with pitched timber ceiling','Garden terrace seating','Bedroom with blue lounge chairs','Bathroom with glass shower']
];
export const examplePath=(tier:number,i:number)=>'/hotels/examples/'+(tier+2)+'-star/'+(i+1)+'.jpg';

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
