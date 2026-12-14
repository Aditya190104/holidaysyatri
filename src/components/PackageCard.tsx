'use client';
import {useEffect,useState} from 'react';
import {cardBadge,priceFor} from '@/lib/package-offers';
import {OfferBadge,RateLine,usePricingTime} from './PackagePrice';
import QuoteLink from './QuoteLink';
import Link from 'next/link';
import Image from 'next/image';
import type { Holiday } from '@/lib/packages';

export default function PackageCard({trip:t}:{trip:Holiday}){
  const rate=priceFor(t,usePricingTime());
  const [local,setLocal]=useState(false);
  const [mobile,setMobile]=useState(false);
  useEffect(()=>{
    if(process.env.NODE_ENV==='development' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname))setLocal(true);
    const viewport=window.matchMedia('(max-width: 1023px)');
    const sync=()=>setMobile(viewport.matches);
    sync();
    viewport.addEventListener('change',sync);
    return ()=>viewport.removeEventListener('change',sync);
  },[]);
  const [id,alt]=t.photos[0];
  return <article className="hy-card">
    <div className="hy-picture">
      <Image src={'/packages/'+id+'.webp'} alt={alt} width={1280} height={800} sizes="(max-width: 679px) 94vw, (max-width: 1049px) 46vw, 400px"/>
      <OfferBadge rate={cardBadge(t,rate,local,mobile)} card/>
      <strong>{t.duration}</strong>
    </div>
    <div className="hy-body">
      <small>{t.destination}</small><h3>{t.title}</h3>
      <p>{t.highlights}</p>
      <div className="hy-facts">{t.hotel} hotel · {t.meals} · Private cab</div>
      <RateLine rate={rate}/>
      <p>Twin sharing · Confirm rates with our team</p>
      <div className="hy-actions"><Link href={'/packages/'+t.slug} aria-label={'View details for '+t.title}>View details</Link>
        <a href={t.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={'Enquire on WhatsApp about '+t.title}>WhatsApp ↗</a></div>
      <QuoteLink className="consult-link" packageId={t.slug}>Request Quote →</QuoteLink>
    </div>
  </article>
}
