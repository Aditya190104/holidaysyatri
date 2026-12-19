'use client';
import {useEffect,useState} from 'react';
import Image from 'next/image';
import {hotels} from '@/lib/catalogue';
import {plans,nightlyRate,priceLabel,type HotelRate} from '@/lib/hotel-plans';
import type {TripDetails} from '@/lib/types';
import {requestJson} from './EnquiryContact';
import styles from './HotelPlans.module.css';

export function useHotelRates(){
  const [items,setItems]=useState<HotelRate[]>([]);
  const [status,setStatus]=useState('Loading hotel rates…');
  useEffect(()=>{
    let active=true;
    requestJson('/api/hotels','GET').then(result=>{
      if(active){setItems(result.items);setStatus('');}
    }).catch(()=>{if(active)setStatus('Hotel rates are unavailable. Reload to try again.');});
    return ()=>{active=false};
  },[]);
  return {items,setItems,status};
}

export default function HotelPlans({draft,change}:{draft:TripDetails;change:(patch:Partial<TripDetails>)=>void}){
  const {items,status}=useHotelRates();
  const hotel=items.find(h=>h.id===draft.hotelId);
  const reset={hotelId:'',hotelName:'',planId:'',mealPlan:'',nightlyPrice:'',indicativeRate:''};
  const options=items.filter(h=>!draft.hotelPreference||h.category===draft.hotelPreference);
  return <section className={styles.panel} aria-label="Hotel plans">
    <div className={styles.selectors}>
      <label className="field">Hotel preference<select name="hotelPreference" value={draft.hotelPreference||''}
        onChange={e=>change({...reset,hotelPreference:e.target.value})}>
        <option value="">All categories</option>
        {hotels.map(h=><option key={h.id}>{h.name}</option>)}
      </select></label>
      <label className="field">Hotel<select name="hotelId" value={draft.hotelId||''} onChange={e=>{
        const h=items.find(x=>x.id===e.target.value);
        change(h?{...reset,hotelId:h.id,hotelName:h.name,destination:h.destination,hotelPreference:h.category}:reset);
      }}>
        <option value="">Help me find a hotel</option>
        {options.map(h=><option key={h.id} value={h.id}>{h.name} · {h.destination}</option>)}
      </select></label>
    </div>
    <h3>{hotel?hotel.name+' · '+hotel.destination:'Choose a stay plan'}</h3>
    {status&&<p role="status">{status}</p>}
    <p>{hotel?'Indicative rates per person for one night. We’ll confirm availability and your full stay total in the quote.':'Choose a meal preference for your quote. Add-ons are estimates per person per night. Meals and rates depend on the hotel.'}</p>
    <div className={styles.grid}>
      {plans.map(plan=>{
        const amount=hotel?nightlyRate(hotel,plan):null;
        const unavailable=!!hotel && amount===null;
        const selected=draft.planId===plan.id;
        return <article key={plan.id} className={styles.card} data-selected={selected}>
          {hotel?.photoVersion&&<Image className={styles.photo} src={'/api/hotels/'+hotel.id+'?v='+hotel.photoVersion}
            alt={hotel.name+' in '+hotel.destination} width={640} height={360} unoptimized/>}
          <div className={styles.body}>
            <small>1 HOTEL NIGHT</small>
            <h4>{plan.name}</h4>
            {unavailable?<p>This meal plan isn’t offered here.</p>:<ul>
              {['Breakfast','Lunch','Dinner'].map((meal,i)=><li key={meal}>
                <span aria-hidden="true" data-included={i<plan.meals}>{i<plan.meals?'✓':'−'}</span>
                {meal} {i<plan.meals?(hotel?'included':'requested'):'excluded'}
              </li>)}
            </ul>}
            <div className={styles.price}>{unavailable?'Unavailable':amount!==null?
              <>₹{amount.toLocaleString('en-IN')}<small>per person per night</small></>:
              <>{plan.hint}<small>{plan.meals?'estimated add-on per person per night':'on request'}</small></>}</div>
            <button type="button" className={'btn '+(selected?'':'outline')} disabled={unavailable} aria-pressed={selected}
              aria-label={'Select '+plan.name} onClick={()=>change(selected?{planId:'',mealPlan:'',nightlyPrice:'',indicativeRate:''}:
                {planId:plan.id,mealPlan:plan.name,nightlyPrice:String(amount??''),indicativeRate:priceLabel(amount)})}>
              {unavailable?'Unavailable':selected?'Selected ✓':'Select plan'}
            </button>
          </div>
        </article>
      })}
    </div>
    {draft.mealPlan&&<p className={styles.summary} role="status">{draft.mealPlan} · {draft.indicativeRate}</p>}
  </section>;
}
