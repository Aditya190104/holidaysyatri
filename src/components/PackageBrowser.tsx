'use client';
import {useState} from 'react';
import {packages} from '@/lib/packages';
import {priceFor} from '@/lib/package-offers';
import {usePricingTime} from './PackagePrice';
import PackageCard from './PackageCard';

export default function PackageBrowser({initial=''}:{initial?:string}){
  const [place,setPlace]=useState(initial);
  const [max,setMax]=useState('');
  const [length,setLength]=useState('');
  const now=usePricingTime();
  const matches=packages.filter(t=>(!place||place===t.destination)&&(!max||priceFor(t,now).price<=Number(max))&&(!length||t.nights===Number(length)))
    .sort((a,b)=>priceFor(a,now).price-priceFor(b,now).price);
  return <>
    <div className="hy-controls">
      <label className="field">Destination<select value={place} onChange={e=>setPlace(e.target.value)}>
        <option value="">All destinations</option>{Array.from(new Set(packages.map(t=>t.destination))).map(p=><option key={p}>{p}</option>)}
      </select></label>
      <label className="field">Max / person<select value={max} onChange={e=>setMax(e.target.value)}>
        <option value="">Any budget</option>{[9999,12999,17999,20000,25000].map(n=><option key={n} value={n}>₹{n.toLocaleString('en-IN')}</option>)}
      </select></label>
      <label className="field">Duration<select value={length} onChange={e=>setLength(e.target.value)}>
        <option value="">Any length</option>{[2,3,4,5].map(n=><option key={n} value={n}>{n} nights</option>)}
      </select></label>
      <button onClick={()=>{setPlace('');setMax('');setLength('')}}>Clear filters</button>
    </div>
    <p role="status" className="hy-count">{matches.length?matches.length+' of '+packages.length+' packages · Lowest price first':'No matching stays. Try a higher budget or clear the filters.'}</p>
    <div className="hy-grid">{matches.map(t=><PackageCard key={t.slug} trip={t}/>)}</div>
  </>
}
