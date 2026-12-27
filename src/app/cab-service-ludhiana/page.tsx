import Image from 'next/image';
import Link from 'next/link';
import {Breadcrumbs,JsonLd} from '@/components/PackageTrail';
import {fleet} from '@/lib/catalogue';
import {collections} from '@/lib/gallery';
import {packages} from '@/lib/packages';
import {businessLocation,businessPhone,businessTel,ludhianaWhatsApp} from '@/lib/business';
import {brand,origin,pageMetadata} from '@/lib/seo';
import {vehicles} from '@/lib/vehicles';
import styles from './page.module.css';

const path='/cab-service-ludhiana';
const title='Cab & Taxi Service in Ludhiana';
const description='Contact HolidaysYatri by V Cabs for taxi booking in Ludhiana. Compare vehicle photos and send your pickup, destination and date for a route and fare check.';
const photo=vehicles.sedan;
const albums=collections.find(c=>c.slug==='cars')!.albums;
const manali=packages.find(t=>t.place==='manali')!;
export const metadata=pageMetadata(path,title+' | '+brand,description);

export default function LudhianaCabs(){
  return <div className={'wrap '+styles.page}>
    <Breadcrumbs links={[['Home','/'],['Cab services','/cab-services'],['Ludhiana',path]]}/>
    <JsonLd data={{'@context':'https://schema.org','@type':'Service',name:'Cab and taxi service in Ludhiana',
      url:origin+path,description,serviceType:'Cab and taxi service',
      provider:{'@type':'Organization','@id':origin+'/#organization',name:brand,telephone:businessPhone,
        location:businessLocation}}}/>
    <header className={styles.hero}>
      <div>
        <span className="eyebrow">{brand}</span>
        <h1>Taxi service in Ludhiana</h1>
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
      <h2>How to request a cab in Ludhiana</h2>
      <ol>
        <li><strong>Your journey</strong>Share the starting point and destination. Include any stops so the team can check the full route.</li>
        <li><strong>Your timing</strong>Give the date and preferred time. If you need to arrive by a particular time, include that too.</li>
        <li><strong>Your group</strong>Count everyone travelling and mention large bags. <Link className={styles.link} href="/fleet">Compare car categories</Link> before sharing a preference.</li>
      </ol>
    </section>
    <section className={styles.fleet}>
      <h2>Which vehicle suits your group?</h2>
      <p>For two people with large suitcases, compare a sedan with an SUV. For a bigger group, ask about the last row and space for bags before choosing a family car or Tempo Traveller.</p>
      <div className={styles.cards}>
        {fleet.map(car=>{
          const album=albums.find(a=>a.slug===car.id)!;
          const image=album.photos[0];
          return <article key={car.id}>
            <Link href={'/gallery/cars/'+car.id}>
              <Image src={image.src} alt={image.alt} width={420} height={280}
                sizes="(max-width:560px) 92vw, (max-width:960px) 45vw, 290px"/>
              <h3>{car.name}</h3>
              <span>View photos →</span>
            </Link>
            <Link className={styles.link} href={'/fleet/'+car.id}>Request a quote<span className={styles.hidden}> for {car.name}</span> →</Link>
          </article>;
        })}
      </div>
      <p>Photos show examples. Ask us to confirm the vehicle, passenger space and fare for your date.</p>
    </section>
    <section className={styles.questions}>
      <h2>Taxi booking questions</h2>
      <div className="faq-list">
        <details><summary>Can I check a particular pickup point in Ludhiana?</summary><p>Yes. Send the location or a nearby landmark with your destination and travel time. Wait for the team to confirm coverage before making travel arrangements.</p></details>
        <details><summary>How much does a taxi in Ludhiana cost?</summary><p>We quote for your journey. Send the pickup and drop points, date, time, passenger count and any return journey details. Ask for the full vehicle price and check whether tolls and parking are included before paying.</p></details>
        <details><summary>Can I request an outstation taxi from Ludhiana?</summary><p>Share both towns, your stops and whether you need a return journey. Ask us to confirm the route first, then check any distance limit, overnight costs and return charges in writing.</p></details>
        <details><summary>How can I compare taxi quotes?</summary><p>Compare the same route, timing and vehicle requirements. Ask for the total in writing, what it includes and whether waiting, parking or extra stops would change it.</p></details>
        <details><summary>Does sending an enquiry reserve a cab?</summary><p>No. Check availability, the total, payment terms and cancellation conditions with the team before confirming. <Link className={styles.link} href="/terms">Read booking terms</Link>.</p></details>
      </div>
    </section>
    <section>
      <h2>Planning a holiday from Ludhiana?</h2>
      <p>Our <Link className={styles.link} href="/packages/manali">Manali packages</Link> start at {manali.pickup}. Travel from Ludhiana to that meeting point is separate. Check your arrival time against the first day’s itinerary before arranging transport.</p>
      <p>For <Link className={styles.link} href="/packages/shimla">Shimla</Link>, check your arrival against the railway station pickup. For <Link className={styles.link} href="/packages/dalhousie">Dalhousie</Link>, plan around the bus stand meeting point. If you’re considering driving directly to your hotel, ask whether the day-one pickup can change and what that would cost.</p>
      <p><Link className={styles.link} href="/himachal-tour-packages">Compare Himachal starting points and stays</Link> · <Link className={styles.link} href="/packages/srinagar">Check Srinagar itineraries</Link> · <Link className={styles.link} href="/gallery/hotels">View hotel photos</Link></p>
      <p>Already sent a request? <Link className={styles.link} href="/track-booking">Track your enquiry</Link> using your reference and phone number.</p>
    </section>
  </div>;
}
