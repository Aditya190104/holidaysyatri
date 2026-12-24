'use client';
import {useState} from 'react';
import OfferNotice from './OfferNotice';
import {destinations} from '@/lib/catalogue';
import {allPackages,featuredPackages} from '@/lib/packages';
import {packageFilters} from '@/lib/package-filters';
import {usePricingTime} from './PackagePrice';
import PackageCard from './PackageCard';

const availablePlaces=destinations.filter(d=>allPackages.some(t=>t.place===d.id));

export default function PackageBrowser({initial=''}:{initial?:string}){
  const [place,setPlace]=useState(initial);
  const [max,setMax]=useState('');
  const [length,setLength]=useState('');
  const [expanded,setExpanded]=useState(false);
  function choose(id:string){
    setPlace(id);
    setMax('');
    setLength('');
    setExpanded(false);
    const url=new URL(window.location.href);
    if(id)url.searchParams.set('destination',id);
    else url.searchParams.delete('destination');
    window.history.replaceState(null,'',url);
  }
  const now=usePricingTime();
  const {matches,budgets,durations,minimum}=packageFilters(place,length,max,now);
  const featured=matches.filter(t=>featuredPackages.includes(t));
  const filtered=!!(place||max||length);
  const showAll=expanded||filtered;
  const visible=showAll?matches:featured;
  const more=matches.length-featured.length;
  return <>
    <div className="hy-controls">
      <label className="field">Destination<select name="destination" value={place} onChange={e=>choose(e.target.value)}>
        <option value="">All destinations</option>{availablePlaces.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
      </select></label>
      <label className="field">Max / person<select value={max} onChange={e=>setMax(e.target.value)}>
        <option value="">Any budget</option>{budgets.map(n=><option key={n} value={n}>₹{n.toLocaleString('en-IN')}</option>)}
      </select></label>
      <label className="field">Duration<select value={length} onChange={e=>setLength(e.target.value)}>
        <option value="">All durations</option>{durations.map(n=><option key={n} value={n}>{n} {n===1?'night':'nights'}</option>)}
      </select></label>
      <button onClick={()=>choose('')}>Clear filters</button>
    </div>
    <p role="status" className="hy-count">{visible.length?visible.length+(visible.length===1?' package':' packages · Lowest estimate first'):
      minimum!=null?`No packages match this budget. Try ₹${minimum.toLocaleString('en-IN')} per person or more, or clear filters.`:
      'No packages match this stay. Clear filters to see all available trips.'}</p>
    <OfferNotice/>
    <div className="hy-grid" id="package-results">{visible.map(t=><PackageCard key={t.slug} trip={t}/>)}</div>
    {!filtered&&more>0&&<div className="hy-all">
      <button type="button" className="btn outline" aria-controls="package-results" aria-expanded={expanded}
        onClick={()=>setExpanded(!expanded)}>{expanded?'Show featured packages':'Show more packages ('+more+')'}</button>
    </div>}
  </>
}
