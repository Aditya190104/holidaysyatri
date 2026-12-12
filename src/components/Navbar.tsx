'use client';
import {businessTel,businessWhatsApp} from '@/lib/business';
import QuoteLink from './QuoteLink';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
export function Brand(){return <Link className="brand" href="/" aria-label="HolidaysYatri.in by V Cabs home"><img src="/assets/approved-logo.png" width={1778} height={601} alt="HolidaysYatri By V Cabs — Your Trusted Travel Partner...!"/></Link>}
const services=[['Cab Services','/cab-services'],['Our Fleet','/fleet'],['Hotels','/hotels']];
const links=[['Destinations','/destinations'],['Packages','/packages'],['About','/about'],['Contact','/contact']];

export default function Navbar(){
  const pathname=usePathname();
  const [open,setOpen]=useState(false);
  const [servicesMode,setServicesMode]=useState<'closed'|'hover'|'open'>('closed');
  const expanded=servicesMode!=='closed';
  function collapse(){setServicesMode('closed')}
  const header=useRef<HTMLElement>(null);
  const menu=useRef<HTMLButtonElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  function close(){setOpen(false);collapse()}
  useEffect(close,[pathname]);
  useEffect(()=>{
    if(!open&&!expanded)return;
    const outside=(e:PointerEvent)=>{if(!header.current?.contains(e.target as Node))close()};
    const media=matchMedia('(min-width: 1024px)');
    media.addEventListener('change',close);
    document.addEventListener('pointerdown',outside);
    return ()=>{media.removeEventListener('change',close);document.removeEventListener('pointerdown',outside)};
  },[open,expanded]);
  function active(href:string){
    return pathname===href||pathname.startsWith(href+'/')||(href==='/packages'&&pathname.startsWith('/tour-packages'));
  }
  function item([label,href]:string[]){
    return <Link key={href} href={href} aria-current={active(href)?'page':undefined} onClick={close}>{label}</Link>
  }
  return <header ref={header} className="journey-nav"
    onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close()}}
    onKeyDown={e=>{
      if(e.key!=='Escape')return;
      if(expanded){collapse();trigger.current?.focus()}
      else if(open){close();menu.current?.focus()}
    }}>
    <div className="wrap journey-row">
      <div onClick={close}><Brand/></div>
      <button ref={menu} className="journey-toggle" aria-label={open?'Close navigation':'Open navigation'}
        aria-expanded={open} aria-controls="main-navigation" onClick={()=>open?close():setOpen(true)}>
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={open?'M5 5l14 14M19 5L5 19':'M3 5h18M3 12h18M3 19h18'}/></svg>
      </button>
      <nav id="main-navigation" className={'journey-links'+(open?' open':'')} aria-label="Main navigation">
        {item(['Home','/'])}
        <div className="journey-services"
          onPointerEnter={e=>{
            if(e.pointerType==='mouse'&&matchMedia('(min-width:1024px) and (hover:hover)').matches)
              setServicesMode(mode=>mode==='closed'?'hover':mode);
          }}
          onPointerLeave={e=>{
            if(servicesMode==='hover'&&!e.currentTarget.querySelector('a:focus'))collapse();
          }}
          onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))collapse()}}>
          <button ref={trigger} aria-expanded={expanded} aria-controls="service-links" data-current={services.some(([,href])=>active(href))} onClick={()=>setServicesMode(servicesMode==='open'?'closed':'open')}>
            <span>Services</span>
            <svg className="services-chevron" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" fill="none">
              <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div hidden={!expanded} id="service-links">{services.map(item)}</div>
        </div>
        {links.map(item)}
        <div className="journey-quick">
          <a href={businessTel} onClick={close}>Call us</a>
          <a href={businessWhatsApp} onClick={close} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
        </div>
      </nav>
      <QuoteLink className="journey-plan" onOpen={close}>Plan My Trip <span aria-hidden="true">↗</span></QuoteLink>
    </div>
  </header>
}
