'use client';
import {useEffect,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {businessDate} from '@/lib/booking';
import {businessTel,businessWhatsApp} from '@/lib/business';
import {choices,consultationDetails} from '@/lib/consultation';
import {packages} from '@/lib/packages';
import {consultationEvent} from './QuoteLink';

const seen='hy-consultation-seen';
export default function Consultation(){
  const path=usePathname();
  const modal=useRef<HTMLDialogElement>(null);
  const opener=useRef<HTMLElement|null>(null);
  const locked=useRef(false);
  const pendingResult=useRef(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [reference,setReference]=useState('');
  const [slug,setSlug]=useState('');
  const [destination,setDestination]=useState('');
  const [today,setToday]=useState('');
  const trip=packages.find(t=>t.slug===slug);
  const selected=trip?.destination===destination?trip:undefined;

  useEffect(()=>{
    const el=modal.current!;
    function show(event?:Event){
      if(el.open||document.querySelector('dialog[open]'))return;
      const args=(event as CustomEvent|undefined)?.detail;
      const context=packages.find(t=>t.slug===(args?.packageId||path.split('/packages/')[1]));
      const place=packages.find(t=>path==='/destinations/'+t.place)?.destination;
      const choice=document.querySelector<HTMLSelectElement>('.journey-search select')?.value;
      const initial=context?.destination||place||packages.find(t=>t.place===choice)?.destination||'';
      opener.current=args?.trigger||null;
      try{sessionStorage.setItem(seen,'1')}catch{}
      if(locked.current||pendingResult.current){
        pendingResult.current=false;
        el.classList.remove('is-closing');
        el.showModal();
        return;
      }
      setError('');setReference('');setToday(businessDate());
      setSlug(context?.slug||'');setDestination(initial);
      el.querySelector('form')?.reset();
      el.classList.remove('is-closing');
      el.showModal();
      el.scrollTop=0;
      el.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
    }
    window.addEventListener(consultationEvent,show);
    let timer:number|undefined;
    function stop(){clearTimeout(timer)}
    if(path==='/'){
      timer=window.setTimeout(()=>{
        try{if(sessionStorage.getItem(seen))return}catch{return}
        if(document.hidden||window.scrollY<80||document.querySelector(
          'dialog[open],.journey-links.open,[aria-expanded=true],form:focus-within,[aria-busy=true],button:disabled[type=submit]'))return;
        show();
      },18000);
      document.addEventListener('input',stop,true);
      document.addEventListener('submit',stop,true);
    }
    return ()=>{
      stop();
      document.removeEventListener('input',stop,true);
      document.removeEventListener('submit',stop,true);
      window.removeEventListener(consultationEvent,show);
      if(el.open)el.close();
    };
  },[path]);

  useEffect(()=>{
    const viewport=window.visualViewport;
    const el=modal.current!;
    function adjust(){
      if(!viewport||!el.open)return;
      el.style.setProperty('--visible-height',viewport.height+'px');
      el.style.setProperty('--visible-top',viewport.offsetTop+'px');
      if(el.contains(document.activeElement))document.activeElement?.scrollIntoView({block:'nearest'});
    }
    el.addEventListener('toggle',adjust);
    viewport?.addEventListener('resize',adjust);
    return ()=>{el.removeEventListener('toggle',adjust);viewport?.removeEventListener('resize',adjust)};
  },[]);
  useEffect(()=>{
    if(reference||error)modal.current?.querySelector<HTMLElement>('[role=status],[role=alert]')?.focus();
  },[reference,error]);

  function close(){
    const el=modal.current!;
    if(!el.open||el.classList.contains('is-closing'))return;
    pendingResult.current=locked.current;
    el.classList.add('is-closing');
    const finish=()=>{
      el.close();
      if(opener.current?.isConnected)opener.current.focus({preventScroll:true});
    };
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)finish();
    else window.setTimeout(finish,160);
  }
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(locked.current||reference||modal.current?.classList.contains('is-closing'))return;
    const form=new FormData(e.currentTarget);
    const get=(key:string)=>String(form.get(key)||'').trim();
    const name=get('name'),phone=get('phone'),email=get('email');
    const details={consultation:true,destination,other:get('other'),date:get('date'),passengers:get('passengers'),
      requirements:get('requirements'),packageId:selected?.slug||''};
    try{
      if(name.length<2)throw Error('Enter your full name.');
      consultationDetails(details,phone,email);
    }catch(err){setError((err as Error).message);return}
    locked.current=true;setBusy(true);setError('');
    try{
      const res=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({type:'contact',name,phone,email,details,consent:get('consent')==='on',website:get('website')})});
      const data=await res.json();
      if(!res.ok){
        setError(res.status===400?data.error:res.status===429?'Please wait a few minutes before trying again.':
          'We couldn’t save your request. Please try again later or contact us on WhatsApp.');
        return;
      }
      if(data.saved!==true||!/^HY-CONTACT-[A-F0-9]{32}$/i.test(data.reference))throw Error();
      setReference(data.reference);
    }catch{setError('We couldn’t verify your request. Please check your connection or contact us before submitting again.')}
    finally{locked.current=false;setBusy(false)}
  }

  return <dialog ref={modal} className="consult" aria-labelledby="consult-heading"
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="consult-shell">
      <div className="consult-top"><span>Free travel consultation</span>
        <button type="button" aria-label="Close consultation" onClick={close}>×</button>
      </div>
      <div className="consult-content">
      {reference?<div className="consult-success" role="status" tabIndex={-1}>
        <span aria-hidden="true">✓</span><h2 id="consult-heading">Enquiry received</h2>
        <p>Our team will check availability and contact you with a quote. Save this reference to track your enquiry.</p>
        <strong>{reference}</strong>
        <Link className="consult-submit" href="/track-booking" onClick={close}>Track my enquiry →</Link>
      </div>:<>
        <h2 id="consult-heading" tabIndex={-1}>Let's plan your perfect getaway.</h2>
        <p>Tell us where you want to go, and our travel experts will help you plan your perfect holiday.</p>
        {selected&&<div className="consult-trip">{selected.title} · {selected.duration}</div>}
        <form onSubmit={submit} aria-busy={busy}>
          <fieldset disabled={busy}>
            <label>Full Name<input name="name" autoComplete="name" placeholder="Your full name" required minLength={2} maxLength={100}/></label>
            <label>WhatsApp / Mobile Number<input type="tel" name="phone" autoComplete="tel" required placeholder="+91 98765 43210" maxLength={40}/></label>
            <label>Email Address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required maxLength={254}/></label>
            <label>Destination<select name="destination" required value={destination} onChange={e=>setDestination(e.target.value)}>
              <option value="">Choose a destination</option>{choices.map(d=><option key={d}>{d}</option>)}
            </select></label>
            {destination==='Other'&&<label className="consult-wide">Where would you like to go?<input name="other" required maxLength={100}/></label>}
            <label>Travel Date<input name="date" type="date" required min={today}/></label>
            <label>Number of Travellers<input name="passengers" type="number" inputMode="numeric" min={1} max={100} defaultValue={2} required/></label>
            <label className="consult-wide">Additional Requirements (optional)<textarea name="requirements" rows={2} placeholder="Hotel preferences, pickup location or special requests" maxLength={1200}/></label>
            <div className="honeypot" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" aria-label="Website"/></div>
            <label className="consult-wide consult-consent"><input type="checkbox" required name="consent"/>
              <span>I agree to share my details with HolidaysYatri, including via WhatsApp, for this enquiry. <a href="/privacy-policy" target="_blank" rel="noreferrer">Privacy notice</a></span>
            </label>
          </fieldset>
          {error&&<div role="alert" tabIndex={-1}>{error} <a href={businessWhatsApp} target="_blank" rel="noreferrer">WhatsApp</a> · <a href={businessTel}>Call us</a></div>}
          <button type="submit" className="consult-submit" disabled={busy}>{busy?'Sending your request…':'Get Free Quote →'}</button>
        </form>
        <div className="consult-foot">No commitment required. <Link href="/trip-planner" onClick={close}>Use the full trip planner</Link></div>
      </>}
      </div>
    </div>
  </dialog>
}
