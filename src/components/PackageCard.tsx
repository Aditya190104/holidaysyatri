'use client';
import {useEffect,useState} from 'react';
import {cardBadge,priceFor} from '@/lib/package-offers';
import {OfferBadge,ProposedRate,RateLine,usePricingTime} from './PackagePrice';
import PackageOptions,{Applied,chat} from './PackageOptions';
import {calculate,range,pending,type Selection} from '@/lib/package-options';
import css from './PackageOptions.module.css';
import QuoteLink from './QuoteLink';
import Link from 'next/link';
import Image from 'next/image';
import type { PackageListing } from '@/lib/packages';

export default function PackageCard({trip:t,featured=false}:{trip:PackageListing;featured?:boolean}){
  const now=usePricingTime();
  const rate='price' in t?priceFor(t,now):null;
  const [localPreview,setLocalPreview]=useState(false);
  useEffect(()=>{
    if(process.env.NODE_ENV==='development' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
      setLocalPreview(true);
    }
  },[]);
  const [value,setValue]=useState<Selection>();
  const [panel,open]=useState<'edit'|'quote'>();
  const base='proposedPrice' in t?t.proposedPrice:rate!.price;
  const quote=value&&calculate(base,value.option,value.meal,Number(value.count));
  const [id,alt]=t.photos[0];
  return <article className="hy-card">
    <div className="hy-picture">
      <Image src={'/packages/'+id+'.webp'} alt={alt} loading={featured?'eager':'lazy'} fetchPriority={featured?'high':'auto'} width={1280} height={800} sizes="(max-width: 679px) 94vw, (max-width: 1049px) 46vw, 400px"/>
      <OfferBadge rate={cardBadge(t,rate,localPreview)} card/>
      <strong>{t.duration}</strong>
    </div>
    <div className="hy-body">
      <small>{t.destination}</small><h3>{t.title}</h3>
      <p>{t.highlights}</p>
      <div className="hy-facts">{value?<>{quote?'Customized stay':'Requested stay'} · {value.meal}{'hotel' in t?' · Private cab':''}</>:'hotel' in t
        ?<>{t.hotel} hotel · {t.meals} · Private cab</>
        :'Ask about hotels, breakfast and a private cab'}</div>
      <div className="hy-pricing">
        {quote?<><div className="hy-rate"><strong style={{fontSize:'clamp(19px, 2vw, 26px)',overflowWrap:'anywhere'}}>{range(quote.price,quote.priceMax)}</strong> / person</div>
          <p>{pending(value?.option.costs)?'Estimated subtotal · Pending charges excluded':'Estimated package total'}</p><p>{'price' in t?'Twin sharing · Confirm rates with our team':'Proposed estimate · Pending approval'}</p></>:'proposedPrice' in t?<ProposedRate amount={t.proposedPrice}/>:rate&&<>
          <RateLine rate={rate}/>
          <p>Twin sharing · Confirm rates with our team</p>
        </>}
        {value&&<Applied value={value} base={base}/>}
        <button type="button" className={css.customize} aria-haspopup="dialog" onClick={()=>open('edit')}>{value?'Edit Customization':'Customize Package'}</button>
      </div>
      <div className="hy-actions"><Link href={'/packages/'+t.slug} aria-label={'View details for '+t.title}>View details</Link>
        <a href={value?chat(t,base,value):t.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={'Enquire on WhatsApp about '+t.title}>WhatsApp ↗</a></div>
      {value?<button type="button" className={'consult-link '+css.request} onClick={()=>open('quote')}>Request Quote →</button>:<QuoteLink className="consult-link" packageId={t.slug}>Request Quote →</QuoteLink>}
      {panel&&<PackageOptions trip={t} base={base} value={value} quote={panel==='quote'} close={()=>open(undefined)}
        apply={next=>{setValue(next);open(undefined)}}/>}
    </div>
  </article>
}
