'use client';
import Image from 'next/image';
import QuoteLink from './QuoteLink';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {businessWhatsApp} from '@/lib/business';

const end=Date.parse('2027-01-02T00:00:00+05:30');
const chat=businessWhatsApp+'?text='+encodeURIComponent('Hello HolidaysYatri, please check New Year 2027 rates and availability. My dates, destination and group size are ');

export default function WinterCampaign(){
  const [active,setActive]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    if(Date.now()>=end)return;
    setActive(true);
    const expiry=setInterval(()=>{if(Date.now()>=end)setActive(false)},60000);
    return ()=>clearInterval(expiry);
  },[]);
  if(!active)return null;
  return <div className="wrap winter-wrap">
    <aside className="winter-banner" aria-label="New Year 2027 enquiries">
      <Image src="/packages/36721862.webp" alt="Winter trail in Manali" fill sizes="(max-width:680px) 94vw, 480px"/>
      <div><div className="journey-kicker">New Year 2027</div>
        <h2>Ring in the year in the mountains</h2>
        <p>Travelling between 29 December and 3 January? Ask about seasonal offers. Festive rates, meals and room availability need a separate quote.</p>
        <button type="button" className="winter-more" onClick={()=>dialog.current?.showModal()}>Explore New Year getaways →</button>
        <a href={chat} target="_blank" rel="noopener noreferrer">Check New Year rates on WhatsApp ↗</a>
      </div>
    </aside>
    <dialog className="winter-popup" ref={dialog} aria-labelledby="winter-title" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <div>
        <Image src="/packages/37466126.webp" alt="Manali mountain skyline" width={640} height={260}/>
        <button type="button" className="winter-close" aria-label="Close New Year offer" onClick={()=>dialog.current?.close()}>×</button>
        <div className="winter-copy">
          <div className="journey-kicker">New Year 2027</div>
          <h2 id="winter-title">Planning a New Year escape?</h2>
          <p>Explore mountain getaways and ask our team for a festive quote. Prices and availability depend on your dates.</p>
          <Link href="/packages" onClick={()=>dialog.current?.close()}>Explore Packages →</Link>
          <QuoteLink onOpen={()=>dialog.current?.close()}>Plan My Trip</QuoteLink>
        </div>
      </div>
    </dialog>
  </div>
}
