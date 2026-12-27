import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {pages} from '@/lib/pages';
import {fleet,hotels,destinations,tours} from '@/lib/catalogue';
import {PageIntro,ListingGrid,Button} from '@/components/ui';
import BookingWidget,{DemoHistory} from '@/components/BookingWidget';
import {TrackBooking} from '@/components/CustomerTools';
import ContactPage from '@/components/ContactPage';
import AboutPage from '@/components/AboutPage';
import {faqs} from '@/lib/faqs';
import {routeIdeas,routeHref} from '@/lib/route-ideas';
import {Breadcrumbs} from '@/components/PackageTrail';
import ServiceGuide from '@/components/ServiceGuide';
import Gallery from '@/components/Gallery';
import {vehicles} from '@/lib/vehicles';
import photos from '@/lib/photos.json';
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(pages).map(section=>({section}));}
import {pageMetadata,excludedSections} from '@/lib/seo';
const sectionTitles:Record<string,string>={
  routes:'One-Way & Outstation Cab Route Ideas | HolidaysYatri',
  'tour-packages':'Custom Tours & Weekend Getaways | HolidaysYatri',
  destinations:'Himachal & Kashmir Destinations | HolidaysYatri','cab-services':'Cab Booking for Local, Airport & Outstation Trips | HolidaysYatri',
  hotels:'Hotel Booking, Meal Plans & Cab Enquiries | HolidaysYatri',about:'About HolidaysYatri by V Cabs | Ludhiana, Punjab',contact:'Contact HolidaysYatri by V Cabs | Ludhiana Cab & Trip Enquiries'
};
export async function generateMetadata({params}:{params:Promise<{section:string}>}):Promise<Metadata>{
  const {section}=await params;
  const page=pages[section];
  if(!Object.hasOwn(pages,section))return {title:'Page not found'};
  const meta=pageMetadata('/'+section,sectionTitles[section]??page.title+' | HolidaysYatri',page.description);
  if(excludedSections.includes(section))meta.robots={index:false,follow:false};
  return meta;
}
export default async function SectionPage({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>}){const {section}=await params;if(!Object.hasOwn(pages,section))notFound();if(section==='contact')return <ContactPage/>;if(section==='gallery')return <Gallery/>;if(section==='about')return <AboutPage/>;const page=pages[section];const query=section==='cab-services'?await searchParams:{};const pickup=typeof query.pickup==='string'?query.pickup.slice(0,100):undefined;const drop=typeof query.drop==='string'?query.drop.slice(0,100):undefined;return <><PageIntro {...page}/><section className="wrap content-section">
{!excludedSections.includes(section)&&<Breadcrumbs links={[['Home','/'],[page.title,'/'+section]]}/>}
{section==='fleet'?<ListingGrid items={fleet} base="/fleet"/>:section==='hotels'?<><ListingGrid items={hotels} base="/hotels"/><div className="spaced"><BookingWidget initialType="hotel"/></div></>:section==='destinations'?<ListingGrid items={destinations} base="/destinations"/>:section==='cab-services'?<BookingWidget initialPickup={pickup} initialDrop={drop}/>:section==='routes'?<div className="route-list">{routeIdeas.map(({pickup,drop})=><a key={pickup+drop} href={routeHref(pickup,drop)}>{pickup} → {drop}<span>Request quote ↗</span></a>)}</div>:section==='tour-packages'?<><div style={{marginBottom:24}}><Button href="/packages">Compare holiday packages &amp; prices →</Button></div><ListingGrid items={tours} base="/tour-packages"/><div className="spaced"><BookingWidget initialType="tour"/></div></>:section==='trip-planner'?<BookingWidget initialType="tour"/>:section==='track-booking'?<TrackBooking/>:section==='demo-enquiries'?<DemoHistory/>:section==='photo-credits'?<div className="faq-list"><h2>Parvati Valley package photos</h2>
<p><a href="https://commons.wikimedia.org/wiki/File:Parvati_Valley_river_kasol.jpg">Parvati Valley river, Kasol</a> by Alok Kumar and <a href="https://commons.wikimedia.org/wiki/File:Manikaran_Gurdwara,_a_Holy_place_for_Shikhs_at_Manikaran_02.jpg">Manikaran Gurdwara</a> by Pinakpani, via Wikimedia Commons. Both images are resized, converted to WebP and cropped for display under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
<h2>Vehicle images</h2>
<p>The Tempo Traveller gallery uses supplied photographs. The other vehicle card images are AI-assisted adaptations of reference photos with new outdoor settings and blank number plates. The Dzire adaptation is shared under CC BY-SA 4.0.</p>
{Object.values(vehicles).filter(v=>v!==vehicles.tempo).map(v=>'source' in v?<p key={v.src}><a href={v.source}>{v.alt} ↗</a> by {v.author} · <a href={v.terms}>{v.license}</a></p>:<p key={v.src}>{v.alt} · Based on a supplied reference photo.</p>)}
<h2>Travel photography</h2>
{Object.entries(photos).filter(([key])=>!Object.hasOwn(vehicles,key)).map(([key,photo])=><p key={key}><a href={photo.source}>{photo.alt} — Pexels ↗</a></p>)}</div>:section==='faqs'?<div className="faq-list">{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>:<div className="empty-panel"><p>{page.description}</p><Button href="/trip-planner">Plan your trip ↗</Button></div>}
<ServiceGuide section={section}/>
</section></>}
