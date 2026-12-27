import Image from 'next/image';
import Link from 'next/link';
import {Breadcrumbs,JsonLd} from '@/components/PackageTrail';
import {destinations} from '@/lib/catalogue';
import {allPackages} from '@/lib/packages';
import {origin,pageMetadata} from '@/lib/seo';
import {businessWhatsApp} from '@/lib/business';
import css from './page.module.css';

const path='/himachal-tour-packages';
const heading='Compare Himachal tour packages';
export const metadata=pageMetadata(path,'Himachal Tour Packages by Duration & Pickup | HolidaysYatri',
  'Choose between Manali, Shimla, Dalhousie, Kasol and Manikaran Sahib. Compare nights, pickup points and meals before planning travel from Ludhiana.',
  heading, [32464426,'Morning light over Manali']);

const groups=destinations.filter(d=>d.tags[0]==='Himachal Pradesh').map(d=>({
  destination:d,
  trips:allPackages.filter(t=>t.place===d.id).sort((a,b)=>a.nights-b.nights)
})).filter(g=>g.trips.length);
const chat=businessWhatsApp+'?text='+encodeURIComponent('Hello HolidaysYatri, please help me compare Himachal packages. My destination, dates, starting city and group size are ');

export default function Himachal(){
  return <div className="wrap hy-page">
    <Breadcrumbs links={[[ 'Home','/' ],['Holiday packages','/packages'],['Himachal Pradesh',path]]}/>
    <JsonLd data={{'@context':'https://schema.org','@type':'ItemList',name:heading,
      itemListElement:groups.map(({destination:d},i)=>({'@type':'ListItem',position:i+1,name:d.name,url:origin+'/packages/'+d.id}))}}/>
    <header className="hy-heading">
      <h1>{heading}</h1>
      <p>Count the nights you can spend in the hills after allowing for travel to the starting point. A two-night stay in Shimla and a two-night stay in Dalhousie begin in different towns.</p>
    </header>
    <section className={css.advice}>
      <h2>Starting in Ludhiana?</h2>
      <p>Budget separately for travel to the pickup point and back. If you need a cab, <Link href="/cab-service-ludhiana">check the route with our Ludhiana team</Link> before booking your stay. A destination package price does not include a departure from Ludhiana.</p>
    </section>
    <nav className={css.jumps} aria-label="Jump to a Himachal destination">
      {groups.map(({destination:d})=><a key={d.id} href={'#'+d.id}>{d.name} ↓</a>)}
    </nav>
    {groups.map(({destination:d,trips},index)=>{
      const first=trips[0];
      const [id,alt]=first.photos[0];
      return <section key={d.id} id={d.id} className={css.row}>
        <Image src={'/packages/'+id+'.webp'} alt={alt} width={1280} height={800}
          sizes="(max-width:700px) 93vw, 360px" loading={index===0?'eager':'lazy'}/>
        <div>
          <h2>{d.name}</h2>
          <p>{'pickup' in first?'Meet at '+first.pickup+'.':'Proposed itinerary. Confirm the meeting point, transport and meals before booking.'}</p>
          <ul>{trips.map(t=><li key={t.slug}>
            <Link href={'/packages/'+t.slug}>{t.title}</Link> · {t.duration} · {'price' in t?t.meals+' · Base '+t.amount+' per person':'Request a quote'}
          </li>)}</ul>
          <Link href={'/packages/'+d.id}>View sightseeing, hotel and meal options →</Link>
        </div>
      </section>;
    })}
    <section className={css.advice}>
      <h2>Before choosing a package</h2>
      <div className="faq-list">
        <details><summary>Which trip fits a short break?</summary><p>For two nights, compare the Ridge and Christ Church in Shimla with Khajjiar meadow on the Dalhousie itinerary. If you want Solang Valley, the shorter Manali itinerary needs three nights.</p></details>
        <details><summary>What changes if I arrive in the evening?</summary><p>Read day one before buying onward tickets. A late arrival can leave little time for sightseeing. Share your arrival and return times and ask which visits can move to another day.</p></details>
        <details><summary>How do I compare the total for my group?</summary><p>Base prices are indicative per person. Open the destination, choose Customize Package and set the group size, stay and meal preferences. Confirm the final group price, any transfers and cancellation terms in writing. <Link href="/gallery/hotels">Compare example hotel rooms</Link>.</p></details>
      </div>
      <a className="btn" href={chat} target="_blank" rel="noopener noreferrer">Ask on WhatsApp ↗</a>
    </section>
  </div>;
}
