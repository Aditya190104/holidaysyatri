import Link from 'next/link';
import {businessPhone,businessTel,businessWhatsApp} from '@/lib/business';
import {JsonLd} from './PackageTrail';
import {origin} from '@/lib/seo';
import styles from './DestinationPackages.module.css';

const planningTips:Record<string,[string,string,string]>={
  sedan:['Travelling to the airport with suitcases? Give the bag count and dimensions before choosing a hatchback or sedan.','See sedan photos','/gallery/cars/sedan'],
  suv:['Check the passenger count and luggage together. For a larger group, compare the family car options before settling on a compact SUV.','Compare family cars','/fleet/premium-cars'],
  'premium-cars':['Using the last row of seats can limit luggage space. Include bulky bags, a folded stroller or mobility equipment in your request.','See family car photos','/gallery/cars/premium-cars'],
  'tempo-traveller':['Tell us about luggage and any stops along the way. Ask which vehicle can accommodate your group before confirming.','View Tempo Traveller photos','/gallery/cars/tempo-traveller'],
  'budget-hotels':['Compare the total for the same dates and occupancy. Ask whether taxes and any extra bed are included before comparing room-only rates.','View budget stay examples','/gallery/hotels/budget'],
  'family-hotels':['Send the ages of children and your preferred room split. Check bed arrangements, extra charges and whether rooms can be close together.','Plan a family holiday','/tour-packages/family-holidays'],
  'luxury-hotels':['Specify what matters most, such as a particular view or room layout. Ask which features the property can confirm in writing.','View luxury stay examples','/gallery/hotels/luxury'],
  'mountain-stay':['Ask how far a cab can reach from the entrance and whether the last stretch involves steps. Mention heavy luggage or walking restrictions.','Explore hill destinations','/destinations'],
  weekend:['With two nights available, compare Shimla’s railway station pickup with the Dalhousie bus stand start. Allow time to reach either meeting point.','Compare package durations','/packages'],
  adventure:['Include your group’s walking experience and preferred activity. Ask how weather changes affect the route and whether equipment and guides cost extra.','Explore Manali itineraries','/packages/manali'],
  honeymoon:['Decide whether to keep a day free or add an outing. For a lake stay, check which Srinagar itinerary includes a private shikara ride.','Compare Srinagar trips','/packages/srinagar'],
  'family-holidays':['Share walking limits and preferred breaks between drives. Ask about room sharing and child meal charges as part of the same quote.','Explore family stays','/hotels/family-hotels']
};

export function PlanningTip({slug}:{slug:string}){
  const tip=planningTips[slug];
  return tip?<p className="desc">{tip[0]} <Link className={styles.more} href={tip[2]}>{tip[1]} →</Link></p>:null;
}

const guides={
  'cab-services':{
    title:'Choosing a cab for your journey',
    service:'Cab and taxi enquiries',
    intro:'For a direct drop, choose One way. If you need the car for sightseeing between pickup and return, send the full route with your dates. The number of stops and waiting time can change the quote.',
    questions:[
      ['What should I include for an airport transfer?', 'Give the airport, terminal, flight number and arrival or departure time. Ask where to meet the driver and how parking and delays affect the fare.'],
      ['Which car should I request?', 'For a light trip, compare the sedan and hatchback options. For a group with suitcases, share both passenger and bag counts so we can check seating and boot space before confirming a model.'],
      ['How do I compare local and outstation fares?', 'For local use, check included hours and kilometres. For an outstation journey, ask about the return leg, tolls, state taxes and driver allowance. Confirm the total in writing before paying.']
    ],
    links:[['Ludhiana cab enquiries','/cab-service-ludhiana'],['Compare car categories','/fleet'],['Explore suggested routes','/routes'],['View car photos','/gallery/cars']]
  },
  hotels:{
    title:'Planning your hotel stay',
    service:'Hotel booking enquiries',
    intro:'Send check-in and check-out dates, the number of rooms and who will share each room. Mention children’s ages and any access requirements so the team can check suitable options.',
    questions:[
      ['How do I compare meal plans?', 'Start with Room Only. If you expect to eat at the hotel, ask which meals are available for your dates. Check the room charge separately from any per-person meal supplement.'],
      ['Can I request a hotel and cab together?', 'Use the trip planner and select both hotel and cab requirements. Include your arrival point, return time and sightseeing stops. Ask for a breakdown of transfers and accommodation.'],
      ['Is the room in the gallery guaranteed?', 'The photos illustrate stay categories. Check the property name, room type, check-in time and cancellation terms in your quote before confirming.']
    ],
    links:[['Compare stay photos','/gallery/hotels'],['Plan a stay with a cab','/trip-planner'],['See holiday packages','/packages']]
  }
};

export default function ServiceGuide({section}:{section:string}){
  if(section!=='hotels'&&section!=='cab-services')return null;
  const guide=guides[section];
  return <section className={styles.info}>
    <JsonLd data={{'@context':'https://schema.org','@type':'Service',name:guide.service,
      url:origin+'/'+section,provider:{'@id':origin+'/#organization'}}}/>
    <h2>{guide.title}</h2>
    <p>{guide.intro}</p>
    <nav className={styles.links} aria-label="Related services">
      {guide.links.map(([name,url])=><Link key={url} href={url}>{name}</Link>)}
    </nav>
    <div className="faq-list">{guide.questions.map(([q,a])=>
      <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
    <p>For a quote, call <a href={businessTel}>{businessPhone}</a> or <a href={businessWhatsApp+'?text='+encodeURIComponent('Hello HolidaysYatri, I would like a '+(section==='hotels'?'hotel':'cab')+' quote.')}>enquire on WhatsApp</a>. We’ll check availability for your dates.</p>
  </section>;
}
