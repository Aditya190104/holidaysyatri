import PackagePrice,{ProposedRate} from '@/components/PackagePrice';
import QuoteLink from '@/components/QuoteLink';
import Link from 'next/link';
import Image from 'next/image';
import {notFound} from 'next/navigation';
import {allPackages as packages} from '@/lib/packages';
import {hasStayGallery,stays} from '@/lib/stays';
import PackageForm from '@/components/PackageForm';

import type {TravelDay} from '@/lib/package-stories';

function Days({days}:{days:readonly TravelDay[]}){
  return <ol>{days.map(([heading,description],i)=>
    <li key={heading}><strong>Day {i+1}</strong><span><b>{heading}</b><br/>{description}</span></li>
  )}</ol>;
}

type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return packages.map(({slug})=>({slug}))}
async function findTrip({params}:Props){
  const {slug}=await params;
  return packages.find(t=>t.slug===slug)??notFound();
}
import {pageMetadata} from '@/lib/seo';
export async function generateMetadata(props:Props){
  const t=await findTrip(props);
  return pageMetadata('/packages/'+t.slug,t.destination+' – '+t.title+' | HolidaysYatri',t.duration+' · '+t.intro);
}
export default async function Detail(props:Props){
  const t=await findTrip(props);
  if(!('price' in t)){
    const [id,alt]=t.photos[0];
    return <div className="wrap hy-page hy-detail">
      <Link href="/packages">← All holiday packages</Link>
      <div className="hy-heading">
        <small>{t.destination} · {t.duration}</small>
        <h1>{t.title}</h1><p>{t.intro}</p>
        <ProposedRate amount={t.proposedPrice}/>
      </div>
      <div className="hy-custom">
        <Image src={'/packages/'+id+'.webp'} alt={alt} width={1280} height={800} sizes="(max-width:800px) 94vw, 740px"/>
        <div className="hy-quote">
          <h2>Plan your visit to {t.destination}</h2>
          <p>Send us your dates and group size. Let us know if you’d like a hotel, meals or a private cab priced separately in your quote.</p>
          <p>Your route, pickup and drop-off, stay, meals and transport are subject to confirmation. Check the inclusions, exclusions and final price per person before booking.</p>
          <QuoteLink className="consult-link" packageId={t.slug}>Request Quote →</QuoteLink>
          <a className="hy-chat" href={t.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
        </div>
      </div>
      <div className="hy-story">
        <h2>Planning your {t.nights+1} days in {t.destination}</h2>
        <p>These questions will help us prepare your quote. Your daily schedule is still open.</p>
        <Days days={t.plan}/>
        {t.place==='kasol'&&<Link href="/destinations/kasol#kasol-stay" className="btn outline">
          <Image src="/hotels/kasol/exterior.webp" width={64} height={36} alt="" style={{borderRadius:6}}/>
          View Kasol hotel photos →
        </Link>}
      </div>
    </div>;
  }
  const stay=hasStayGallery(t.place)?stays[t.place]:null;
  const banner=t.place==='shimla'
    ? [stays.shimla.photos[0],stays.shimla.photos[3]].map(({file,alt})=>({src:'/hotels/shimla/'+file+'.webp',alt}))
    : t.photos.map(([id,alt])=>({src:'/packages/'+id+'.webp',alt}));
  return <div className="wrap hy-page hy-detail">
    <Link href="/packages">← All holiday packages</Link>
    <div className="hy-heading"><small>{t.destination} · {t.duration}</small>
      <h1>{t.title}</h1><p>{t.intro}</p>
      <PackagePrice trip={t}/>
      <QuoteLink className="consult-link" packageId={t.slug}>Get Free Quote →</QuoteLink>
      <p>Minimum 2 adults sharing one twin or double room. Our team must confirm supplier rates and availability before booking.</p>
    </div>
    <div className="hy-gallery">{banner.map(({src,alt},i)=>
      <a key={src} href={src} target="_blank" rel="noopener noreferrer" aria-label={'Open full photo of '+alt}>
        <Image src={src} alt={alt} width={1280} height={t.place==='shimla'?960:800} loading={i?'lazy':'eager'} sizes={i?'(max-width:700px) 65vw, 450px':'(max-width:700px) 95vw, 800px'}/>
      </a>)}</div>
    <div className="hy-columns">
      <div className="hy-story">
        <h2>Your stay in {t.destination}</h2>
        <p>{t.place==='shimla'?'After exploring Shimla, settle in for':'You’ll spend'} {t.nights} nights in a {t.hotel.toLowerCase()} hotel with a private bathroom. {t.meals==='Breakfast'
          ?'Breakfast is included each morning from day two through departure. Lunch and dinner are separate.'
          :'Dinner is included from your first evening, and breakfast each morning through departure. Lunch is separate.'} We’ll confirm the hotel and room type in your quote.</p>
        {stay&&<Link href={`/destinations/${t.place}#${t.place}-stay`} className="btn outline">
          <Image src={`/hotels/${t.place}/${stay.photos[0].file}.webp`} width={64} height={42} alt="" style={{borderRadius:6,objectFit:'cover'}}/>
          View {stay.name} stay photos →
        </Link>}
        <h2>Day by day</h2>
        <Days days={t.itinerary}/>
        <h2>What’s included</h2>
        <p>Along with your stay and meals, we include pickup and drop-off at {t.pickup}. A private cab covers the sightseeing drives listed above, including the driver, fuel and standard parking. You’ll explore on foot without a guide.{t.upgraded?' One private shikara ride is included.':''}</p>
        <h2>Budget separately for</h2>
        <p>Please budget for your own travel to and from {t.pickup}, applicable taxes, entry tickets, permits, other meals, optional activities, guides, insurance and extra driving. Single rooms, extra beds and child rates are quoted separately.</p>
        <h2>Before you travel</h2>
        <p>{t.season} These estimates assume non-holiday dates. Weather, road openings, snow and permits cannot be guaranteed. Ask for the final total, changes and cancellation terms before paying.</p>
      </div>
      <PackageForm key={t.slug} trip={t}/>
    </div>
    <div className="hy-actions hy-dock"><QuoteLink packageId={t.slug}>Request quote</QuoteLink><a href={t.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div>
  </div>
}
