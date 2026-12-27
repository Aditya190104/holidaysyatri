import Image from 'next/image';
import Link from 'next/link';
import {Breadcrumbs,JsonLd} from '@/components/PackageTrail';
import {DestinationLinks} from '@/components/DestinationPackages';
import {businessLocation,businessPhone,businessTel,ludhianaWhatsApp} from '@/lib/business';
import {brand,origin,pageMetadata} from '@/lib/seo';
import {vehicles} from '@/lib/vehicles';
import styles from './page.module.css';

const path='/cab-service-ludhiana';
const title='Cab & Taxi Service in Ludhiana';
const description='Contact HolidaysYatri by V Cabs, based in Ludhiana, Punjab. Share your travel date and route to check availability and request a cab quote.';
const photo=vehicles.sedan;
export const metadata=pageMetadata(path,title+' | HolidaysYatri by V Cabs',description);

export default function LudhianaCabs(){
  return <div className={'wrap '+styles.page}>
    <Breadcrumbs links={[['Home','/'],['Cab services','/cab-services'],['Ludhiana',path]]}/>
    <JsonLd data={{'@context':'https://schema.org','@type':'Service',name:title,
      url:origin+path,description,serviceType:'Cab and taxi enquiries',
      provider:{'@type':'Organization','@id':origin+'/#organization',name:brand,telephone:businessPhone,
        location:businessLocation}}}/>
    <header className={styles.hero}>
      <div>
        <span className="eyebrow">{brand}</span>
        <h1>Cab &amp; taxi service in Ludhiana</h1>
        <p>HolidaysYatri by V Cabs is based in Ludhiana, Punjab, India. Tell us where you need to go and when. We’ll check whether we can cover your route and confirm the details before you book.</p>
        <div className={styles.actions}>
          <a className="btn" href={ludhianaWhatsApp} target="_blank" rel="noopener noreferrer">Enquire on WhatsApp ↗</a>
          <a className="btn outline" href={businessTel}>Call {businessPhone}</a>
        </div>
        <Link className={styles.link} href="/cab-services">Use the cab enquiry form →</Link>
      </div>
      <figure>
        <Image src={photo.src} alt={photo.alt} width={1344} height={800} preload sizes="(max-width: 800px) 92vw, (max-width: 1300px) 43vw, 555px"/>
        <figcaption>Illustrative vehicle. We’ll check the model and seating for your dates.</figcaption>
      </figure>
    </header>
    <section className={styles.guide}>
      <h2>What to include in your cab request</h2>
      <ol>
        <li><strong>Your journey</strong>Share the starting point and destination. Include any stops so the team can check the full route.</li>
        <li><strong>Your timing</strong>Give the date and preferred time. If you need to arrive by a particular time, include that too.</li>
        <li><strong>Your group</strong>Count everyone travelling and mention large bags. <Link className={styles.link} href="/fleet">Compare car categories</Link> before sharing a preference.</li>
      </ol>
    </section>
    <section className={styles.questions}>
      <h2>Before you book</h2>
      <div className="faq-list">
        <details><summary>Can I check a particular pickup point in Ludhiana?</summary><p>Yes. Send the location or a nearby landmark with your destination and travel time. Wait for the team to confirm coverage before making travel arrangements.</p></details>
        <details><summary>How can I compare taxi quotes?</summary><p>Compare the same route, timing and vehicle requirements. Ask for the total in writing, what it includes and whether waiting, parking or extra stops would change it.</p></details>
        <details><summary>Does sending an enquiry reserve a cab?</summary><p>No. Check availability, the total, payment terms and cancellation conditions with the team before confirming. <Link className={styles.link} href="/terms">Read booking terms</Link>.</p></details>
      </div>
    </section>
    <section>
      <h2>Planning a holiday?</h2>
      <p>Explore our tour packages separately. Each itinerary has its own starting arrangements. Check the meeting point and what’s included before planning your travel there.</p>
      <DestinationLinks/>
    </section>
  </div>;
}
