import WinterCampaign from '@/components/WinterCampaign';
import PackageCard from '@/components/PackageCard';
import {featuredPackages} from '@/lib/packages';
import OfferNotice from '@/components/OfferNotice';
import Hero from '@/components/Hero';
import BookingWidget from '@/components/BookingWidget';
import Reveal from '@/components/Reveal';
import {Button,SectionHeading,ListingGrid} from '@/components/ui';
import {fleet,hotels,destinations,tours} from '@/lib/catalogue';
import Link from 'next/link';
const services=[['cab','Cab & Taxi','Check your route and request a quote from our Ludhiana team.','/cab-services'],['hotel','Hotel Stays','Explore accommodation preferences for your next escape.','/hotels'],['holiday','Holiday Planning','Shape your own itinerary around the people you travel with.','/tour-packages']];
function ServiceIcon({kind}:{kind:string}){return <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==='cab'?<><path d="M5 20v-5l3-7h16l3 7v5M5 15h22M8 20h16M8 20v3h-3v-3m22 0v3h-3v-3"/><path d="M9 17h3m8 0h3"/></>:kind==='hotel'?<><path d="M4 24V8m24 16V14H12a4 4 0 0 0-4 4v2m-4 0h24M4 24h24"/><rect x="7" y="11" width="7" height="5" rx="2"/></>:<><path d="M5 24 13 9l5 9 4-6 6 12H5Z"/><circle cx="24" cy="7" r="3"/><path d="m10 15 3 2 3-2"/></>}</svg>}
import {routeIdeas,routeHref} from '@/lib/route-ideas';
import {faqs} from '@/lib/faqs';
import {pageMetadata,origin,brand,homeSeoTitle} from '@/lib/seo';
import {businessContact,businessLocation,businessPhone,socials} from '@/lib/business';
const homepage=origin+'/';
// Render the banner in the initial layout and refresh the cached page after expiry.
export const revalidate=3600;
const campaignEnd=Date.parse('2027-01-02T00:00:00+05:30');
const description='Official website of HolidaysYatri by V Cabs in Ludhiana, Punjab. Request a taxi quote or compare hotel stays and tour packages in Himachal and Kashmir.';
export const metadata={
  ...pageMetadata('/',homeSeoTitle,description),
  // Next normalizes root canonicals to the bare origin. Emit the exact sitemap URL below.
  alternates:null
};
const organizationId=homepage+'#organization';
const identity={
  '@context':'https://schema.org',
  '@graph':[
    {
      '@type':'Organization','@id':organizationId,name:brand,
      location:businessLocation,description,
      alternateName:['HolidaysYatri','Holidays Yatri'],url:homepage,
      logo:homepage+'assets/approved-logo.png',
      telephone:businessPhone,email:businessContact().email,
      sameAs:socials().filter(s=>s.name!=='WhatsApp'&&s.url).map(s=>s.url)
    },
    {
      '@type':'WebSite','@id':homepage+'#website',url:homepage,name:brand,
      alternateName:['HolidaysYatri','Holidays Yatri','holidaysyatri.in'],publisher:{'@id':organizationId}
    }
  ]
};
export default function Home(){return <>
<link rel="canonical" href={homepage}/>
<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(identity).replace(/</g,'\\u003c')}}/>
<Hero/><Reveal/>{Date.now()<campaignEnd&&<WinterCampaign end={campaignEnd}/>}
<section className="home-section" id="packages"><div className="wrap">
  <SectionHeading eyebrow="Featured stays" title="Explore our holiday packages" description="Compare nights, meal plans and pickup points before you choose a trip."/>
  <OfferNotice/>
  <div className="hy-grid hy-featured">{featuredPackages.map(trip=><PackageCard key={trip.slug} trip={trip}/>)}</div>
  <div className="hy-all"><Button href="/packages">View all packages →</Button></div>
</div></section>
<section className="home-section" id="destinations"><div className="wrap"><SectionHeading eyebrow="Explore India" title="Popular destinations" description="Explore sightseeing plans for Himachal Pradesh and Kashmir, from the Ridge in Shimla to Dal Lake in Srinagar." action={<Button href="/destinations" variant="outline">All destinations ↗</Button>}/><ListingGrid items={destinations} base="/destinations"/></div></section>
<section className="home-section why"><div className="wrap"><SectionHeading eyebrow="Based in Ludhiana, Punjab" title="Plan with HolidaysYatri by V Cabs" description="Our team helps you compare stays, choose a cab and tailor your itinerary."/><p>Looking for Holidays Yatri in Ludhiana? You’re on our official website, holidaysyatri.in. <Link href="/about">About our business</Link> or <Link href="/contact">check our contact details</Link> before confirming a trip.</p><div className="steps">{[['01','Personalised planning','Choose your travel type, dates and group size.'],['02','Transparent enquiries','Pricing and availability will be checked before confirmation.'],['03','Connected travel','Bring your ride, hotel and itinerary requirements together.']].map(([n,t,d])=><article key={t}><span className="step-number">{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></div></section>
<div className="trust-band"><div className="wrap trust">{[['01','One place to plan','Cabs, stays and holidays'],['02','Flexible choices','Tailor your travel preferences'],['03','Quote-first approach','Personalised quotations']].map(([icon,title,desc])=><div className="trust-item" key={title}><span className="trust-icon" aria-hidden="true">{icon}</span><div><strong>{title}</strong><small>{desc}</small></div></div>)}</div></div>
<section className="home-section services-section"><div className="wrap"><SectionHeading eyebrow="Travel your way" title="Cab and travel services" description="Start with the journey, the stay or the whole holiday."/><div className="steps">{services.map(([n,title,desc,href])=><article key={title}><span className="service-icon"><ServiceIcon kind={n}/></span><h3>{title}</h3><p>{desc}</p><Link href={href}>Explore services →</Link></article>)}</div>
  <div id="booking"><h3>Plan your journey</h3><BookingWidget/></div>
</div></section>
<div className="wrap">
<details className="travel-extra"><summary>Compare our cars</summary><section className="home-section" id="cabs"><div className="wrap"><SectionHeading eyebrow="01 / On the road" title="Find your perfect ride." description="Compare our cars and request a quote. Photos show examples. We’ll confirm the model and seating for your trip." action={<Button href="/fleet" variant="outline">View all vehicles ↗</Button>}/><ListingGrid items={fleet} base="/fleet" balanced/></div></section></details>
<details className="travel-extra"><summary>Explore hotel categories</summary><section className="home-section subtle" id="hotels"><div className="wrap"><SectionHeading eyebrow="02 / Stay somewhere special" title="A place to call your own." description="Browse stay styles. Images are inspiration, not confirmed hotel partners or available rooms." action={<Button href="/hotels" variant="outline">Explore stays ↗</Button>}/><ListingGrid items={hotels} base="/hotels" balanced/></div></section></details>
<details className="travel-extra"><summary>Custom tours and holiday styles</summary><section className="home-section subtle" id="tours"><div className="wrap"><SectionHeading eyebrow="04 / Made for you" title="Holidays worth remembering." description="Travel ideas to customise. Destinations, itinerary, duration, inclusions and prices are subject to a personalised quote." action={<Button href="/tour-packages" variant="outline">Explore tours ↗</Button>}/><ListingGrid items={tours} base="/tour-packages"/></div></section></details>
<details className="travel-extra"><summary>How it works</summary><section className="home-section"><div className="wrap"><SectionHeading eyebrow="Simple steps" title="How it works." description="Send your requirements, review a quotation and confirm with our team."/><div className="steps">{[['01','Tell us your plans','Choose cab, hotel or tour and enter your travel details.'],['02','Get a tailored quote','Our team reviews your request and prepares a quotation.'],['03','Confirm your journey','A booking will only be confirmed after business approval.']].map(([n,t,d])=><article key={t}><span className="step-number">{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div></div></section></details>
<details className="travel-extra"><summary>Route ideas and travel advice</summary><section className="home-section subtle"><div className="wrap lower-grid"><div><SectionHeading eyebrow="On the map" title="Plan your route." description="Explore example routes and ask our team to confirm availability and fares."/><div className="route-list">{routeIdeas.map(({pickup,drop})=><Link key={pickup+drop} href={routeHref(pickup,drop)}>{pickup} → {drop}<span>Enquire ↗</span></Link>)}</div></div><div><SectionHeading eyebrow="Travel advice" title="Need help choosing a route?" description="Share your pickup point, dates and preferred stops with our team."/><div className="empty-panel"><Button href="/contact" variant="outline">Contact us ↗</Button></div></div></div></section></details>
<details className="travel-extra"><summary>Frequently asked questions</summary><section className="home-section"><div className="wrap faq-layout"><SectionHeading eyebrow="Good to know" title="Your questions, answered." description="Helpful information before you plan your journey."/><div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section></details>
</div>
<section className="home-section final-cta" id="contact"><div className="wrap"><div className="callout"><div><div className="eyebrow">Make it yours</div><h2>Your next story starts here.</h2><p>Share your dates, group size and preferred destination for a personalised quote.</p></div><Button href="/trip-planner" variant="light">Plan My Trip ↗</Button></div></div></section></>}
