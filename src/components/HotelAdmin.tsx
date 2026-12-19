'use client';
import {useState,type FormEvent} from 'react';
import {hotels} from '@/lib/catalogue';
import {useHotelRates} from './HotelPlans';
import styles from './HotelPlans.module.css';

export default function HotelAdmin(){
  const {items,setItems,status}=useHotelRates();
  const [id,select]=useState('');
  const [message,report]=useState('');
  const [busy,setBusy]=useState(false);
  const hotel=items.find(item=>item.id===id);
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    const form=e.currentTarget;
    const data=new FormData(form);
    setBusy(true);report('');
    try{
      const response=await fetch('/api/hotels',{method:'POST',body:data});
      const result=await response.json();
      if(!response.ok)throw Error(result.error||'Could not save rates.');
      setItems(result.items);form.reset();select('');report('Hotel rates saved.');
    }catch(error){report(error instanceof Error?error.message:'Unable to save.');}
    finally{setBusy(false);}
  }
  return <details className="journey-drafts">
    <summary>Hotel rates and photos</summary>
    <div className={styles.panel}>
      <label className="field">Manage hotel<select value={id} disabled={busy} onChange={e=>{select(e.target.value);report('')}}>
        <option value="">Add a hotel</option>
        {items.map(h=><option key={h.id} value={h.id}>{h.name} · {h.destination}</option>)}
      </select></label>
      <p>Enter INR per person per night. Only enter a meal add-on if the hotel offers that plan. Leave it blank to disable it. Saving publishes these indicative rates.</p>
      <form key={id} onSubmit={save} className={styles.selectors}>
        <input type="hidden" name="id" value={id}/>
        <label className="field">Hotel name<input required name="name" maxLength={100} defaultValue={hotel?.name}/></label>
        <label className="field">Destination<input required name="destination" maxLength={100} defaultValue={hotel?.destination}/></label>
        <label className="field">Category<select required name="category" defaultValue={hotel?.category||''}>
          <option value="">Select category</option>{hotels.map(h=><option key={h.id}>{h.name}</option>)}
        </select></label>
        <label className="field">Room Only (₹)<input type="number" name="base" min="1" required defaultValue={hotel?.base}/></label>
        <label className="field">Breakfast + Lunch add-on (₹)<input type="number" name="lunch" min="1" placeholder="Suggested 500–700" defaultValue={hotel?.lunch??''}/></label>
        <label className="field">All Meals Included add-on (₹)<input type="number" name="allMeals" min="1" placeholder="Suggested 900–1,200" defaultValue={hotel?.allMeals??''}/></label>
        <label className="field">Property photo · JPG, PNG or WebP under 4 MB
          <input type="file" accept="image/jpeg,image/png,image/webp" name="photo"/>
          {hotel?.photoVersion&&<a href={'/api/hotels/'+id+'?v='+hotel.photoVersion} target="_blank" rel="noreferrer">View current photo · leave blank to keep</a>}
        </label>
        <button className="btn" disabled={busy||!!status}>{busy?'Saving…':'Save hotel rates'}</button>
      </form>
      <p role="status">{status||message}</p>
    </div>
  </details>;
}
