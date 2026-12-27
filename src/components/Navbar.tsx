'use client';
import {businessTel,businessWhatsApp,ludhianaWhatsApp} from '@/lib/business';
import QuoteLink from './QuoteLink';
import {ContactIcon} from './ContactIcons';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
export function Brand(){return <Link className="brand" href="/" aria-label="HolidaysYatri by V Cabs home"><img src="/assets/approved-logo.png" width={1778} height={601} alt="HolidaysYatri by V Cabs"/></Link>}
const services=[['Cab Services','/cab-services'],['Our Cars','/fleet'],['Hotels','/hotels']];
const links=[['Destinations','/destinations'],['Packages','/packages'],['About','/about'],['Contact','/contact']];
const tripChat=businessWhatsApp+'?text='+encodeURIComponent('Hello HolidaysYatri, I want to plan a trip');
const icons={
  home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5Z',
  cab:'M3 17v-5l3-7h12l3 7v5H3Zm0-6h18M5 17v3h2v-3m10 0v3h2v-3M6 14h2m8 0h2',
  menu:'M4 6h16M4 12h16M4 18h16'
};
function NavIcon({name}:{name:keyof typeof icons}){
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>;
}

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
    <nav className="journey-dock" aria-label="Mobile shortcuts">
      <Link href="/" aria-current={pathname==='/'?'page':undefined} onClick={close}><NavIcon name="home"/>Home</Link>
      <Link href="/packages" aria-current={active('/packages')?'page':undefined} onClick={close}><NavIcon name="explore"/>Explore</Link>
      <a className="dock-chat" href={pathname==='/cab-service-ludhiana'?ludhianaWhatsApp:tripChat} target="_blank" rel="noopener noreferrer" aria-label="Plan a trip on WhatsApp" onClick={close}><ContactIcon name="whatsapp"/></a>
      <Link href="/cab-services" aria-current={active('/cab-services')?'page':undefined} onClick={close}><NavIcon name="cab"/>Cab</Link>
      <button type="button" aria-controls="main-navigation" aria-expanded={open}
        onClick={()=>{menu.current?.focus({preventScroll:true});open?close():setOpen(true)}}>
        <NavIcon name="menu"/>Menu
      </button>
    </nav>
  </header>
}
