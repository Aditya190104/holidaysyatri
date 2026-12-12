'use client';
import {useState} from 'react';
import Image from 'next/image';
import {vehicles} from '@/lib/vehicles';
import photos from '@/lib/photos.json';
import localPhotos from '@/lib/local-photos.json';
export type PhotoKey=keyof typeof photos;
export default function Photo({name,className='',priority=false}:{name:PhotoKey;className?:string;priority?:boolean}){
 const photo=photos[name]; const local=(localPhotos as Record<string,string>)[name];
 const [failed,setFailed]=useState<string[]>([]);
 if(Object.hasOwn(vehicles,name)){
   const vehicle=vehicles[name as keyof typeof vehicles];
   return <div className={`photo vehicle-photo ${className}`}>
     <Image src={vehicle.src} alt={vehicle.alt} width={1344} height={800}
       sizes="(max-width: 699px) 94vw, (max-width: 1040px) 46vw, 420px"
       loading={priority?'eager':'lazy'}/>
   </div>;
 }
 const src=[local,photo.url].find(x=>x&&!failed.includes(x));
 const remote=src===photo.url;
 const widths=priority?[640,1024,1800]:[480,800,1200];
 const srcSet=remote?widths.map(w=>`${photo.url.replace(/w=\d+$/,`w=${w}`)} ${w}w`).join(', '):undefined;
 return <div className={`photo ${className}`}>
 {src?<img src={src} srcSet={srcSet} sizes={priority?'(max-width: 860px) 94vw, 46vw':'(max-width: 540px) 95vw, (max-width: 800px) 48vw, 33vw'} alt={photo.alt} width={priority?1800:1200} height={priority?1000:750} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'} decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(old=>[...old,src])}/>:<span className="photo-fallback" role="img" aria-label={photo.alt}>Photo unavailable</span>}
 </div>;
}
