'use client';
import {useEffect,useRef,useState} from 'react';
import {fleet} from '@/lib/catalogue';
import {businessDate} from '@/lib/booking';
import type {Holiday} from '@/lib/packages';
import EnquiryContact from './EnquiryContact';

export default function PackageForm({trip}:{trip:Holiday}){
  const quote=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
    if(quote.current) observer.observe(quote.current);
    return ()=>observer.disconnect();
  },[]);
  const [vehiclePreference,setVehicle]=useState('');
  const [date,setDate]=useState('');
  const [passengers,setPassengers]=useState('2');
  const [travelCategory,setCategory]=useState('Couple');
  return <div id="quote" ref={quote} data-visible={visible} className="hy-quote">
    <h2>Request a quote</h2><p>{trip.title} · {trip.duration}</p>
    <EnquiryContact type="tour" selected={trip.destination}
      details={{vehiclePreference,date,passengers,travelCategory,pickup:trip.pickup,destination:trip.destination,
        days:String(trip.nights+1),hotelRequired:'Required',cabRequired:'Required',
        requirements:trip.title+' ('+trip.slug+') • '+trip.hotel+' hotel • '+trip.meals+' • Confirm supplier rates before booking.'}}>

        <label className="field full">Arrival date<input type="date" min={businessDate()} required value={date} onChange={e=>setDate(e.target.value)}/></label>
        <label className="field">Travellers<input type="number" required min={2} max={100} value={passengers} onChange={e=>setPassengers(e.target.value)}/></label>
        <label className="field">Travel group<select value={travelCategory} onChange={e=>setCategory(e.target.value)}>
          {['Couple','Family','Friends','Group'].map(g=><option key={g}>{g}</option>)}
        </select></label>

        <label className="field full">Vehicle preference (optional)
          <select name="vehiclePreference" value={vehiclePreference} onChange={e=>setVehicle(e.target.value)}>
            <option value="">No preference</option>{fleet.map(v=><option key={v.id}>{v.name}</option>)}
          </select>
        </label>
    </EnquiryContact>
    <a className="hy-chat" href={trip.whatsapp+(vehiclePreference?encodeURIComponent('\nVehicle preference: '+vehiclePreference):'')} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp ↗</a>
  </div>
}
