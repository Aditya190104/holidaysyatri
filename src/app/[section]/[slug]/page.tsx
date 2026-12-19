import StayGallery from '@/components/StayGallery';
import {hasStayGallery,stays} from '@/lib/stays';
import type {Metadata} from 'next';
import {notFound,permanentRedirect} from 'next/navigation';
import {fleet,hotels,destinations,tours} from '@/lib/catalogue';
import Link from 'next/link';
import {PageIntro,VehicleModels} from '@/components/ui';
import BookingWidget from '@/components/BookingWidget';
import Photo from '@/components/Photo';
const groups={fleet,hotels,destinations,'tour-packages':tours};
function find(section:string,slug:string){return Object.hasOwn(groups,section)?groups[section as keyof typeof groups].find(x=>x.id===slug):undefined;}
export function generateStaticParams(){return Object.entries(groups).flatMap(([section,items])=>items.map(item=>({section,slug:item.id})));}
import {pageMetadata} from '@/lib/seo';
export async function generateMetadata({params}:{params:Promise<{section:string;slug:string}>}):Promise<Metadata>{const {section,slug}=await params;const item=find(section,slug);return item?pageMetadata('/'+section+'/'+slug,item.name+' | HolidaysYatri',item.description):{title:'Page not found'};}
export default async function Detail({params}:{params:Promise<{section:string;slug:string}>}){const {section,slug}=await params;const item=find(section,slug);if(!item){if(({fleet:['muv','tempo-traveller'],hotels:['heritage-stay','coastal-stay'],destinations:['goa','jaipur','dharamshala'],'tour-packages':['group-tours']} as Record<string,string[]>)[section]?.includes(slug))permanentRedirect(`/${section}`);notFound();}return <><PageIntro title={item.name} description={item.description}/><section className="wrap content-section"><div className="detail-grid"><Photo className="detail-art" name={item.photo}/><div><h2>{section==='fleet'?'Request a vehicle quote':'Explore this travel idea'}</h2><p className="desc">{section==='fleet'?'The photo shows one example. Share your group size and luggage needs so we can confirm the model, seating and fare for your dates.':section==='hotels'?'Choose a hotel and compare meal plans below. The category photo is illustrative. Our team will confirm your stay and final price.':section==='tour-packages'?'Share your preferred destination, travel dates and group size. We’ll check the route, places to stay and transport before quoting. Confirm meals, pickup and drop-off with us before booking.':item.description+' No verified rates or availability are published.'}</p>{section==='fleet'?<VehicleModels models={item.tags}/>:<div className="meta">{item.tags.map(tag=><span key={tag}>{tag}</span>)}</div>}{section==='destinations'&&<Link className="btn outline" href={'/packages?destination='+item.id}>Explore Packages →</Link>}</div></div>
  {section==='destinations'&&hasStayGallery(slug)&&<StayGallery key={slug} slug={slug} stay={stays[slug]}/>}
  <BookingWidget initialType={item.type} selected={item.name} initialDestination={section==='destinations'?item.name:undefined}/></section></>}
