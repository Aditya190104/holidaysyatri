'use client';
import {useEffect,useState} from 'react';
import {hasLivePricing,priceFor} from '@/lib/package-offers';
import type {Holiday} from '@/lib/packages';

export function usePricingTime(){
  const [now,setNow]=useState(0);
  useEffect(()=>{
    if(!hasLivePricing)return;
    setNow(Date.now());
    const timer=setInterval(()=>setNow(Date.now()),30000);
    return ()=>clearInterval(timer);
  },[]);
  return now;
}

type Rate=ReturnType<typeof priceFor>;

export function OfferBadge({rate,card=false}:{rate:Pick<Rate,'badge'|'big'>;card?:boolean}){
  if(!rate.badge)return null;
  const big=rate.big;
  return <span className={`offer-pill${card?' on-photo':''}${big?' big-offer':''}`}>
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M2 3a1 1 0 0 1 1-1h7l8 8a1 1 0 0 1 0 1.4L11.4 18a1 1 0 0 1-1.4 0l-8-8V3Zm6 3a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z"/>
    </svg>
    {rate.badge}
  </span>;
}

export default function PackagePrice({trip}:{trip:Holiday}){
  const rate=priceFor(trip,usePricingTime());
  return <><OfferBadge rate={rate}/><RateLine rate={rate}/></>;
}

export function ProposedRate({amount}:{amount:number}){
  return <>
    <RateLine rate={{amount:'₹'+amount.toLocaleString('en-IN')}}/>
    <p>Proposed estimate · Pending approval</p>
  </>;
}

export function RateLine({rate}:{rate:{amount:string;original?:string;terms?:string}}){
  return <>
    <div className="hy-rate">{rate.original?<del aria-label={'Original price '+rate.original}>{rate.original}</del>:'Indicative from '}
      <strong>{rate.amount}</strong> / person
    </div>
    {rate.terms&&<p>{rate.terms}</p>}
  </>;
}
