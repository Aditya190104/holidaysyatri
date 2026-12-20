'use client';
import {useEffect,useState,type FormEvent} from 'react';
import {allPackages,type PackageListing} from '@/lib/packages';
import {range,pending,costFields,mealRates,type CostKey,type Costs,basis,calculate,meals,money,starting,tiers,type Option} from '@/lib/package-options';
import {requestJson} from './EnquiryContact';
import css from './PackageOptions.module.css';

export default function PackageManager(){
  const [trip,select]=useState<PackageListing>(allPackages[0]);
  const [tier,choose]=useState(tiers[0]);
  const [opened,open]=useState(false);
  const places=[...new Set(allPackages.map(t=>t.destination))];
  return <details className="journey-drafts" onToggle={e=>open(e.currentTarget.open)}>
    <summary>Package Customization &amp; Pricing Manager</summary>
    {opened&&<div className={css.manager}>
      <div className={css.fields}>
        <label>Destination<select value={trip.destination} onChange={e=>select(allPackages.find(t=>t.destination===e.target.value)!)}>
          {places.map(p=><option key={p}>{p}</option>)}</select></label>
        <label>Package<select value={trip.slug} onChange={e=>select(allPackages.find(t=>t.slug===e.target.value)!)}>
          {allPackages.filter(t=>t.destination===trip.destination).map(t=><option key={t.slug} value={t.slug}>{t.title}</option>)}</select></label>
        <label>Hotel category<select value={tier} onChange={e=>choose(e.target.value)}>
          {tiers.map(t=><option key={t}>{t}</option>)}</select></label>
      </div>
      <Editor key={trip.slug+tier} trip={trip} tier={tier}/>
    </div>}
  </details>
}

function Editor({trip,tier}:{trip:PackageListing;tier:string}){
  const [item,set]=useState<Option>();
  const [message,report]=useState('Loading…');
  const [busy,lock]=useState(false);
  const base=starting(trip);
  const [preview,setPreview]=useState('2');
  useEffect(()=>{
    requestJson('/api/package-options?admin=1&slug='+trip.slug,'GET').then(({items})=>{
      set(items.find((o:Option)=>o.tier===tier)??{tier,name:'',description:'',facilities:'',rates:{},photos:[],version:'',hotel:null,extra:0,enabled:false,costs:{unit:'person',nights:trip.nights},active:[]});
      report('');
    }).catch(()=>report('Could not load the current rates. Reopen to retry.'));
  },[trip,tier]);
  if(!item)return <p role="status">{message}</p>;
  const draft=item;
  function change(patch:Partial<Option>){set({...draft,...patch});report('');}
  function reprice(costs:Costs,active=draft.active??[]){
    change({costs,active,rates:mealRates(costs,active)});
  }
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;
    const body=new FormData(form);
    body.set('tier',tier);body.set('slug',trip.slug);body.set('version',draft.version);
    lock(true);report('');
    try{
      const response=await fetch('/api/package-options',{method:'POST',body});
      const result=await response.json();
      if(!response.ok)throw Error(result.error);
      set(result.items.find((o:Option)=>o.tier===tier));
      form.reset();
      report(draft.enabled?'Indicative rates saved.':'Saved privately. This category is disabled.');
    }catch(err){report(err instanceof Error?err.message:'Save failed.');}
    finally{lock(false);}
  }
  return <form onSubmit={save}>
    <p><b>{money(base)} per person · {trip.duration}</b> · {basis(trip)}</p>
    {item.costs?<p>Enter indicative minimum and maximum rates in whole rupees. Leave taxi, other components or extras blank for pending confirmation. Enter zero only for known zero costs. The starting package is for comparison only. Exclude accommodation, meals, taxi and extras from the net trip amount. For room rates we allow two guests per room, rounding up. Enter actual meal counts for the entire trip.</p>:<><button type="button" className="btn outline" onClick={()=>reprice({unit:'person',nights:trip.nights},[])}>Switch to nightly pricing</button><p>Enter differences in INR per person for the entire trip. Compare the hotel with the original stay and each meal plan with the original meals. Use negative amounts for savings, 0 for no change. Leave a meal blank to disable it.</p></>}
    <fieldset disabled={busy}>
      <div className={css.fields}>
        <label>Hotel name<input name="name" maxLength={100} value={item.name} onChange={e=>change({name:e.target.value})}/></label>
        <label>Description<textarea name="description" maxLength={500} value={item.description} onChange={e=>change({description:e.target.value})}/></label>
        <label>Facilities<textarea name="facilities" maxLength={500} value={item.facilities} onChange={e=>change({facilities:e.target.value})}/></label>
        {!item.costs&&<><label>Hotel adjustment<input type="number" name="hotel" value={item.hotel??''} onChange={e=>change({hotel:e.target.value===''?null:Number(e.target.value)})}/></label>
        <label>Other adjustment<input type="number" name="extra" value={item.extra} onChange={e=>change({extra:Number(e.target.value)})}/></label>
        </>}<label>Add photos · 4 MB per save<input type="file" multiple accept="image/png,image/jpeg,image/webp" name="photos"/></label>
      </div>
      <div className={css.fields}>{item.photos.map(id=><label key={id}>
        <img src={'/api/package-options/'+id} alt={tier+' in '+trip.destination} width="130"/>
        <span><input type="checkbox" name="remove" value={id}/> Remove on save</span>
      </label>)}</div>
      {item.costs&&<>
        <input type="hidden" name="model" value="nightly"/>
        <div className={css.fields}>
          <label>Nightly rate basis<select name="unit" value={item.costs.unit} onChange={e=>reprice({...item.costs!,unit:e.target.value as Costs['unit']})}>
            <option value="person">Per person</option><option value="room">Per room · twin sharing</option>
          </select></label>
          {(Object.keys(costFields) as CostKey[]).map(k=><label key={k}>{costFields[k]}
            <input type="number" name={k} min="0" value={item.costs![k]??''} onChange={e=>reprice({...item.costs!,[k]:e.target.value===''?undefined:Number(e.target.value)})}/>
          </label>)}
          <label>Preview travellers<input type="number" min="2" max="100" value={preview} onChange={e=>setPreview(e.target.value)}/></label>
        </div>
      </>}
      <div className={css.fields}>
        {meals.map(m=>{
          const q=calculate(base,item,m,Number(preview));
          return <label key={m}>{m}{item.costs?<><span><input type="checkbox" name="active" value={m} checked={item.active?.includes(m)??false}
              onChange={e=>reprice(item.costs!,e.target.checked?[...item.active??[],m]:item.active!.filter(x=>x!==m))}/> Offer plan</span>
              {item.rates[m]!=null&&<span>Meals {money(item.rates[m])} per guest for the trip</span>}</>:<input name={m} type="number" placeholder="Disabled" value={item.rates[m]??''}
            onChange={e=>change({rates:{...item.rates,[m]:e.target.value===''?null:Number(e.target.value)}})}/>}
            <output>{q?range(q.price,q.priceMax)+' / person · '+range(q.total,q.totalMax)+(pending(item.costs)?' subtotal':' total'):'No rate'}</output></label>;
        })}
      </div>
      <label><input type="checkbox" name="enabled" checked={item.enabled} onChange={e=>change({enabled:e.target.checked})}/> Enable this category and publish approved details and indicative rates</label>
      <button className="btn" type="submit">{busy?'Saving…':item.enabled?'Save and publish':'Save disabled category'}</button>
    </fieldset>
    <p role="status">{message}</p>
  </form>;
}
