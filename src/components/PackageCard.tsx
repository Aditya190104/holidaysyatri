'use client';
import {useEffect,useState} from 'react';
import {cardBadge,priceFor} from '@/lib/package-offers';
import {OfferBadge,ProposedRate,RateLine,usePricingTime} from './PackagePrice';
import QuoteLink from './QuoteLink';
import Link from 'next/link';
import Image from 'next/image';
import type { PackageListing } from '@/lib/packages';

export default function PackageCard({trip:t}:{trip:PackageListing}){
  const now=usePricingTime();
  const rate='price' in t?priceFor(t,now):null;
  const [localPreview,setLocalPreview]=useState(false);
  useEffect(()=>{
    if(process.env.NODE_ENV==='development' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
      setLocalPreview(true);
    }
  },[]);
  const [id,alt]=t.photos[0];
  return <article className="hy-card">
    <div className="hy-picture">
      <Image src={'/packages/'+id+'.webp'} alt={alt} width={1280} height={800} sizes="(max-width: 679px) 94vw, (max-width: 1049px) 46vw, 400px"/>
      <OfferBadge rate={cardBadge(t,rate,localPreview)} card/>
      <strong>{t.duration}</strong>
    </div>
    <div className="hy-body">
      <small>{t.destination}</small><h3>{t.title}</h3>
      <p>{t.highlights}</p>
      <div className="hy-facts">{'hotel' in t
        ?<>{t.hotel} hotel · {t.meals} · Private cab</>
        :'Ask about hotels, breakfast and a private cab'}</div>
      <div className="hy-pricing">
        {'proposedPrice' in t?<ProposedRate amount={t.proposedPrice}/>:rate&&<>
          <RateLine rate={rate}/>
          <p>Twin sharing · Confirm rates with our team</p>
        </>}
      </div>
      <div className="hy-actions"><Link href={'/packages/'+t.slug} aria-label={'View details for '+t.title}>View details</Link>
        <a href={t.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={'Enquire on WhatsApp about '+t.title}>WhatsApp ↗</a></div>
      <QuoteLink className="consult-link" packageId={t.slug}>Request Quote →</QuoteLink>
    </div>
  </article>
}
