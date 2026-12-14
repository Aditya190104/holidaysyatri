import PackagePrice,{ProposedRate} from '@/components/PackagePrice';
import QuoteLink from '@/components/QuoteLink';
import Link from 'next/link';
import Image from 'next/image';
import {notFound} from 'next/navigation';
import {allPackages as packages} from '@/lib/packages';
import PackageForm from '@/components/PackageForm';

type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return packages.map(({slug})=>({slug}))}
async function findTrip({params}:Props){
  const {slug}=await params;
  return packages.find(t=>t.slug===slug)??notFound();
}
import {pageMetadata} from '@/lib/seo';
export async function generateMetadata(props:Props){
  const t=await findTrip(props);
  return pageMetadata('/packages/'+t.slug,t.destination+' – '+t.title+' | HolidaysYatri',t.duration+' · '+t.highlights);
}
export default async function Detail(props:Props){
  const t=await findTrip(props);
  if(!('price' in t)){
    const [id,alt]=t.photos[0];
    return <div className="wrap hy-page hy-detail">
      <Link href="/packages">← All holiday packages</Link>
      <div className="hy-heading">
        <small>{t.destination} · {t.duration}</small>
        <h1>{t.title}</h1><p>{t.highlights}</p>
        <ProposedRate amount={t.proposedPrice}/>
      </div>
      <div className="hy-custom">
        <Image src={'/packages/'+id+'.webp'} alt={alt} width={1280} height={800} sizes="(max-width:800px) 94vw, 740px"/>
        <div className="hy-quote">
          <h2>Plan your visit to {t.destination}</h2>
          <p>Share your travel dates, group size and preferred pickup point. Tell us if you would like a hotel, breakfast or a private cab.</p>
          <p>Our team will confirm the itinerary, availability, inclusions and price per person in your quote.</p>
          <QuoteLink className="consult-link" packageId={t.slug}>Request Quote →</QuoteLink>
          <a className="hy-chat" href={t.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
        </div>
      </div>
    </div>;
  }
  return <div className="wrap hy-page hy-detail">
    <Link href="/packages">← All holiday packages</Link>
    <div className="hy-heading"><small>{t.destination} · {t.duration}</small>
      <h1>{t.title}</h1><p>{t.highlights}</p>
      <PackagePrice trip={t}/>
      <QuoteLink className="consult-link" packageId={t.slug}>Get Free Quote →</QuoteLink>
      <p>Minimum 2 adults sharing one twin or double room. Our team must confirm supplier rates and availability before booking.</p>
    </div>
    <div className="hy-gallery">{t.photos.map(([id,alt],i)=>
      <a key={id} href={'/packages/'+id+'.webp'} target="_blank" rel="noopener noreferrer" aria-label={'Open full photo of '+alt}>
        <Image src={'/packages/'+id+'.webp'} alt={alt} width={1280} height={800} loading={i?'lazy':'eager'} sizes={i?'(max-width:700px) 65vw, 450px':'(max-width:700px) 95vw, 800px'}/>
      </a>)}</div>
    <div className="hy-columns">
      <div className="hy-story">
        <h2>Your stay in {t.destination}</h2>
        <p>{t.nights} nights in a {t.hotel.toLowerCase()} hotel with a private bathroom. {t.meals} included daily, starting with {t.meals==='Breakfast'?'breakfast on day two':'dinner on arrival'} and ending with breakfast on departure. We’ll confirm the property and room type in your quote.</p>
        <h2>Day by day</h2>
        <ol>{t.itinerary.map((day,i)=><li key={day}><strong>Day {i+1}</strong><span>{day}{t.upgraded&&i===1?' Finish with a one-hour private shikara ride on Dal Lake, weather permitting.':''}</span></li>)}</ol>
        <h2>What’s included</h2>
        <p>Stay and meals as above, return transfers from {t.pickup} and a private cab for the listed sightseeing drives with driver, fuel and standard parking. Walking sections are self-guided.{t.upgraded?' One private shikara ride is included.':''}</p>
        <h2>Budget separately for</h2>
        <p>Travel to and from {t.pickup}, applicable taxes, entry tickets, permits, unlisted meals, optional activities, guides, insurance and extra driving. Single rooms, extra beds and child rates are quoted separately.</p>
        <h2>Before you travel</h2>
        <p>{t.season} These estimates assume non-holiday dates. Weather, road openings, snow and permits cannot be guaranteed. Ask for the final total, changes and cancellation terms before paying.</p>
      </div>
      <PackageForm key={t.slug} trip={t}/>
    </div>
    <div className="hy-actions hy-dock"><QuoteLink packageId={t.slug}>Request quote</QuoteLink><a href={t.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div>
  </div>
}
