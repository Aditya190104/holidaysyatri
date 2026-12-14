'use client';
import {useState} from 'react';
import OfferNotice from './OfferNotice';
import {destinations} from '@/lib/catalogue';
import {allPackages,featuredPackages,type PackageListing} from '@/lib/packages';
import {priceFor} from '@/lib/package-offers';
import {usePricingTime} from './PackagePrice';
import PackageCard from './PackageCard';

export default function PackageBrowser({initial=''}:{initial?:string}){
  const [place,setPlace]=useState(initial);
  const [max,setMax]=useState('');
  const [length,setLength]=useState('');
  const [expanded,setExpanded]=useState(false);
  function choose(id:string){
    setPlace(id);
    setExpanded(false);
    const url=new URL(window.location.href);
    if(id)url.searchParams.set('destination',id);
    else url.searchParams.delete('destination');
    window.history.replaceState(null,'',url);
  }
  const now=usePricingTime();
  const startingPrice=(t:PackageListing)=>'proposedPrice' in t?t.proposedPrice:priceFor(t,now).price;
  const matches=allPackages.filter(t=>(!place||place===t.place)&&
    (!max||startingPrice(t)<=Number(max))&&(!length||t.nights===Number(length)))
    .sort((a,b)=>startingPrice(a)-startingPrice(b));
  const featured=matches.filter(t=>featuredPackages.includes(t));
  const showAll=expanded||!!max||!!length;
  const visible=showAll?matches:featured;
  const more=matches.length-featured.length;
  return <>
    <div className="hy-controls">
      <label className="field">Destination<select name="destination" value={place} onChange={e=>choose(e.target.value)}>
        <option value="">All destinations</option>{destinations.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
      </select></label>
      <label className="field">Max / person<select value={max} onChange={e=>setMax(e.target.value)}>
        <option value="">Any budget</option>{[9999,12999,17999,20000,25000].map(n=><option key={n} value={n}>₹{n.toLocaleString('en-IN')}</option>)}
      </select></label>
      <label className="field">Duration<select value={length} onChange={e=>setLength(e.target.value)}>
        <option value="">Any length</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} {n===1?'night':'nights'}</option>)}
      </select></label>
      <button onClick={()=>{choose('');setMax('');setLength('')}}>Clear filters</button>
    </div>
    <p role="status" className="hy-count">{visible.length?visible.length+(visible.length===1?' package':' packages · Lowest estimate first'):'No matching stays. Try a higher budget or clear the filters.'}</p>
    <OfferNotice/>
    <div className="hy-grid" id="package-results">{visible.map(t=><PackageCard key={t.slug} trip={t}/>)}</div>
    {!max&&!length&&more>0&&<div className="hy-all">
      <button type="button" className="btn outline" aria-controls="package-results" aria-expanded={expanded}
        onClick={()=>setExpanded(!expanded)}>{expanded?'Show featured packages':'Show more packages ('+more+')'}</button>
    </div>}
  </>
}
