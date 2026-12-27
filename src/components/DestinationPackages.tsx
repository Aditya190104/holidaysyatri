import Link from 'next/link';
import {allPackages} from '@/lib/packages';
import {guides} from '@/lib/destination-guides';
import {destinations} from '@/lib/catalogue';
import {hasStayGallery,stays} from '@/lib/stays';
import {origin} from '@/lib/seo';
import PackageTrail,{JsonLd} from './PackageTrail';
import PackageCard from './PackageCard';
import StayGallery from './StayGallery';
import BookingWidget from './BookingWidget';
import styles from './DestinationPackages.module.css';

const arrivalAdvice:Record<keyof typeof guides,string>={
  manali:'Check which stop your overnight bus uses. If it differs from Manali Volvo parking, ask about the extra transfer before you buy tickets.',
  shimla:'Share the train number and arrival time at Shimla railway station. A late arrival can shorten your first evening on the Ridge.',
  dalhousie:'Allow time to reach Dalhousie bus stand. If Khajjiar is your priority, ask how road access might change the sightseeing day.',
  srinagar:'Compare your flight times with the lake itinerary. Ask which activities can move to another day if your flight arrives late.',
  kasol:'Tell us where your bus stops and whether you prefer to walk or arrange a transfer to the stay. Ask for that cost separately.',
  'manikaran-sahib':'Share your preferred time at the gurdwara and the departure time of your return bus. Ask for the overnight stop and both transfers in writing.'
};

export function DestinationLinks({exclude}:{exclude?:string}){
  return <nav aria-label="Packages by destination" className={styles.links}>
    {destinations.filter(d=>d.id!==exclude).map(d=><Link key={d.id} href={'/packages/'+d.id}>{d.name} {d.id==='manikaran-sahib'?'trip':'packages'}</Link>)}
  </nav>;
}

export default function DestinationPackages({place}:{place:keyof typeof guides}){
  const guide=guides[place];
  const trips=allPackages.filter(t=>t.place===place);
  const first=trips[0];
  return <div className="wrap hy-page">
    <PackageTrail trip={first}/>
    <JsonLd data={{'@context':'https://schema.org','@type':'ItemList',name:guide.heading,
      itemListElement:trips.map((t,i)=>({'@type':'ListItem',position:i+1,name:t.title,url:origin+'/packages/'+t.slug}))}}/>
    <header className="hy-heading">
      <small>{destinations.find(d=>d.id===place)?.tags[0]}</small>
      <h1>{guide.heading}</h1>
      <p>{guide.intro}</p>
    </header>
    <section className={styles.routes} aria-labelledby="routes">
      <h2 id="routes">{trips.length>1?'Compare itineraries':'Plan your stay'}</h2>
      <div className={styles.shortcuts}>
        {trips.map(t=><a key={t.slug} href={'#'+t.slug}>
          <strong>{t.title}</strong>
          <span>{t.nights} {t.nights===1?'night':'nights'} · {'price' in t?'From '+t.amount:'Proposed ₹'+t.proposedPrice.toLocaleString('en-IN')} per person ↓</span>
        </a>)}
      </div>
      <p className={styles.note}>Indicative rates only. Use <strong>Customize Package</strong> to compare 2, 3 and 4-star stays and meal plans. Stay subtotals exclude pending charges.</p>
      {trips.map(t=><div key={t.slug} id={t.slug} className={styles.route}>
        <PackageCard trip={t} featured={t===first}/>
        <div className="hy-story">
          <h3>{t.title} · {'itinerary' in t?'Day by day':'Questions for your quote'}</h3>
          <p>{'pickup' in t?'Pickup and drop-off at '+t.pickup+'. A private cab covers the listed drives. Travel to the pickup point is separate.':'This is a proposed route. Ask us to confirm the pickup, return cab, hotel and meals for your dates.'}</p>
          <ol>{('itinerary' in t?t.itinerary:t.plan).map(([title,body],i)=>
            <li key={title}><strong>Day {i+1}</strong><span><b>{title}</b><br/>{body}</span></li>)}</ol>
          <Link className={styles.more} href={'/packages/'+t.slug}>Explore {t.title} →</Link>
        </div>
      </div>)}
    </section>
    {hasStayGallery(place)&&<StayGallery slug={place} stay={stays[place]}/>}
    <section className={styles.info}>
      <h2>Before you travel to {first.destination}</h2>
      <p>{arrivalAdvice[place]} <Link href="/cab-services">Request a separate cab quote</Link> or <Link href="/gallery/hotels">compare example hotel rooms</Link>.</p>
      <p>Travelling from Ludhiana? <Link href="/cab-service-ludhiana">Check a separate cab request</Link> before arranging travel to your meeting point. {place!=='srinagar'&&<Link href="/himachal-tour-packages">Compare Himachal stays by duration</Link>}</p>
      {'season' in first&&<p>{first.season}</p>}
      <div className="faq-list">
        {guide.questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        {place==='manali'&&'pickup' in first&&<details><summary>Does the Manali tour package include a taxi from Ludhiana?</summary><p>The listed trips begin at {first.pickup}. Ask for a <Link href="/cab-service-ludhiana">separate route and fare check</Link> for travel from Ludhiana. Share your return date too, so you can compare the cost of both transfers with your package total before booking.</p></details>}
        <details><summary>When is my booking confirmed?</summary><p>An enquiry does not reserve a room or cab. Review the final price, availability, payment and cancellation conditions in your quotation before confirming. <Link href="/terms">Booking terms</Link></p></details>
      </div>
    </section>
    <BookingWidget initialType="tour" selected={first.destination} initialDestination={first.destination}/>
    <h2>Explore other destinations</h2>
    <DestinationLinks exclude={place}/>
  </div>;
}
