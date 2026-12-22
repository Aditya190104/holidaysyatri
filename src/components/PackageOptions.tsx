'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {businessDate} from '@/lib/booking';
import {businessWhatsApp} from '@/lib/business';
import type {PackageListing} from '@/lib/packages';
import Image from 'next/image';
import CategoryGallery,{examplePath} from './CategoryGallery';
import {range,pending,basis,categories,priceLines,calculate,difference,meals,mealNotes,money,summary,tiers,transport,type Option,type Selection} from '@/lib/package-options';
import EnquiryContact,{requestJson} from './EnquiryContact';
import css from './PackageOptions.module.css';

export function chat(t:PackageListing,base:number,s:Selection){
  return businessWhatsApp+'?text='+encodeURIComponent('Hello HolidaysYatri, please check availability and rates for\n'+summary(t,base,s));
}

export function Applied({value:s,base}:{value:Selection;base:number}){
  const q=calculate(base,s.option,s.meal,Number(s.count));
  return <div className={css.applied}>
    <b>{categories[tiers.indexOf(s.option.tier)].title}</b>{s.option.name&&' · '+s.option.name}
    <div>{s.meal} · {s.vehicle}</div>
    <div>{s.date&&s.date+' · '}{s.count} travellers</div>
    {q?<div>{pending(s.option.costs)?'Estimated subtotal':'Estimated total'} · {range(q.total,q.totalMax)} for {s.count} travellers
      {pending(s.option.costs)?<div>Excludes pending charges. See quote breakdown.</div>:<div>Change per person {difference(q.delta)} to {difference(q.priceMax-base)}</div>}</div>:<div>Preferences only · Customized price on request</div>}
  </div>;
}

type Props={trip:PackageListing;base:number;value?:Selection;quote:boolean;close:()=>void;enquire:(s:Selection)=>void;apply:(s?:Selection)=>void};
export default function PackageOptions({trip,base,value,quote,close,enquire,apply}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const heading=useId();
  const totals=useRef<HTMLDivElement>(null);
  const [items,setItems]=useState<Option[]>([]);
  const [status,report]=useState('Loading options…');
  const [tier,choose]=useState(value?.option.tier||'');
  const [meal,pick]=useState(value?.meal||'');
  const [vehicle,ride]=useState(value?.vehicle||transport[0]);
  const [date,travel]=useState(value?.date||'');
  const [count,guests]=useState(value?.count||'2');
  const [group,groupAs]=useState('Couple');
  const [notes,note]=useState('');
  const [saved,setSaved]=useState(false);
  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    if(!quote)requestJson('/api/package-options?slug='+trip.slug,'GET').then(({items})=>{
      setItems(items);report(items.length?'':'No categories are currently open. Contact us on WhatsApp for a tailored stay.');
    }).catch(()=>report('We couldn’t load the rates. Please reopen this panel or contact us on WhatsApp.'));
    return ()=>el.close();
  },[trip.slug,quote]);
  const option=quote?value?.option:items.find(o=>o.tier===tier);
  const available=(o:Option,m:string)=>o.version==='request'||o.rates[m]!=null;
  const selection=option&&meals.includes(meal)&&available(option,meal)?{option,meal,vehicle,date,count}:undefined;
  const q=option?calculate(base,option,selection?.meal??'',Number(count)):null;
  const validCount=/^(?:[2-9]|[1-9]\d|100)$/.test(count);
  const canApply=selection&&validCount&&(!date||date>=businessDate());
  return <dialog ref={dialog} className={css.dialog} aria-labelledby={heading} onCancel={close}>
    <div className={css.head}>
      <div><b>{trip.destination} · {trip.duration}</b><h2 id={heading}>{trip.title}</h2>
        {option&&validCount&&<button className={css.jump} type="button" onClick={()=>totals.current?.scrollIntoView({block:'center'})}>
          {q?range(q.price,q.priceMax)+' each · '+range(q.total,q.totalMax)+(selection?(pending(option.costs)?' subtotal':' total'):' before meals'):'Price on request'} ↓
        </button>}</div>
      <button type="button" onClick={close} aria-label="Close package panel">×</button>
    </div>
    <div className={css.inside}>
      {quote&&selection?<Applied base={base} value={selection}/>:<>
        <p>Starting at <b>{money(base)} per person</b> · {basis(trip)}</p>
        {status&&<p role="status">{status}</p>}
        {items.length>0&&<>
          {items.some(o=>o.version==='request')&&<p className={css.applied}>Tell us your preferences. Our team will confirm the hotel, meals and price in your quote.</p>}
          <fieldset><legend>Choose your hotel</legend>
            <p className={css.disclaimer}>Hotel images are representative examples of the selected category. Actual hotels may vary depending on the destination, availability and travel dates. Our team will confirm the final hotel before booking.</p>
            <div className={css.choices}>{tiers.map((t,index)=>{
              const o=items.find(x=>x.tier===t);
              return <label key={t} data-selected={tier===t&&!!o}>
                <input type="radio" name="tier" value={t} checked={tier===t&&!!o} disabled={!o}
                  onChange={()=>{choose(t);if(o&&!available(o,meal))pick('')}}/>
                <strong>{categories[index].title}</strong>
                <Image src={examplePath(index,0)} alt={categories[index].title+' example'} width={360} height={216}/>
                <span>{categories[index].description}</span>
                {o?.name&&<b>{o.name}</b>}
                <b>{!o?'Unavailable':o.costs?.nightly!=null?range(o.costs.nightly,o.costs.maximum)+' per '+o.costs.unit+' per night':o.hotel===null?'On request':difference(o.hotel)+' hotel'}</b>
              </label>;
            })}</div>
          </fieldset>
          {option&&<CategoryGallery key={tier} tier={tiers.indexOf(tier)}/>}
          {option&&<div className={css.property}>
            {option.description&&<p>{option.description}</p>}
            {option.facilities&&<p><b>Facilities</b> · {option.facilities}</p>}
            {option.photos.length>0&&<div>{option.photos.map((id,i)=><a key={id} href={'/api/package-options/'+id} target="_blank" rel="noreferrer">
              <img src={'/api/package-options/'+id} alt={(option.name||tier)+' photo '+(i+1)}/></a>)}</div>}
          </div>}
          <fieldset><legend>Choose your meals</legend>
            <div className={css.choices}>{meals.map((m,i)=><label key={m} data-selected={meal===m&&option&&available(option,m)}>
              <input type="radio" name="meal" value={m} checked={!!option&&meal===m&&available(option,m)} disabled={!option||!available(option,m)} onChange={()=>pick(m)}/>
              <strong>{m}</strong><span>{mealNotes[i]}</span>
              {option&&<b>{!available(option,m)?'Unavailable':option.rates[m]==null?'On request':option.costs?money(option.rates[m])+' meals per person for the trip':difference(option.rates[m])}</b>}
            </label>)}</div>
          </fieldset>
          <p>Vehicle preferences and any change to the taxi fare will be confirmed in your quote.</p>
        </>}
      </>}
      {(quote||items.length>0)&&<><div className={css.fields}>
        <label>Travel date{!quote?' (optional)':''}<input disabled={saved} type="date" min={businessDate()} value={date} onChange={e=>travel(e.target.value)}/></label>
        <label>Travellers<input disabled={saved} type="number" min="2" max="100" value={count} onChange={e=>guests(e.target.value)}/></label>
        <label>Transport preference<select disabled={saved} value={vehicle} onChange={e=>ride(e.target.value)}>{transport.map(t=><option key={t}>{t}</option>)}</select></label>
      </div>
      <div ref={totals} aria-live="polite" className={css.total}>
        <b>{q?range(q.price,q.priceMax):money(base)} / person</b>
        {!validCount?<div>Choose 2 to 100 travellers.</div>:option?
          priceLines(base,{option,meal:selection?.meal??'',count,date,vehicle}).map(line=><div key={line}>{line}</div>):<div>Starting estimate</div>}
        <p>Indicative rates only. Final hotel and pricing depend on availability, travel dates and confirmation from the HolidaysYatri team.</p>
      </div>
      {date&&date<businessDate()&&<p role="alert">Choose today or a later date.</p>}
      {quote&&selection&&option?<>
        {validCount&&date>=businessDate()?<EnquiryContact onSaved={()=>setSaved(true)} type="tour" selected={trip.destination}
          customization={{packageId:trip.slug,tier,meal,vehicle,version:option.version,base,price:q?.price??null,priceMax:q?.priceMax??null}}
          details={{date,passengers:count,destination:trip.destination,days:String(trip.nights+1),pickup:'pickup' in trip?trip.pickup:'To be agreed',
            hotelRequired:'Required',cabRequired:'price' in trip?'Required':'Not decided',travelCategory:group,requirements:notes}}>
          <label className="field full">Travel group<select value={group} onChange={e=>groupAs(e.target.value)}>
            {['Couple','Family','Friends','Group'].map(g=><option key={g}>{g}</option>)}</select></label>
          <label className="field full">Additional requirements<textarea maxLength={1200} value={notes} onChange={e=>note(e.target.value)}/></label>
        </EnquiryContact>:<p>Enter a travel date and group size to continue.</p>}
        {validCount&&<a className="hy-chat" href={chat(trip,base,selection)} target="_blank" rel="noreferrer">Enquire on WhatsApp ↗</a>}
      </>:<div className={css.actions}>
        <button className="btn" disabled={!canApply} onClick={()=>apply(selection)}>Apply Customization</button>
        <button type="button" className="btn outline" disabled={!canApply} onClick={()=>selection&&enquire(selection)}>Continue to enquiry</button>
        {value&&<button className="btn outline" onClick={()=>apply()}>Reset package</button>}
      </div>}</>}
    </div>
  </dialog>;
}
