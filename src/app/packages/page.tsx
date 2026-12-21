import {DestinationLinks} from '@/components/DestinationPackages';
import Link from 'next/link';
import {destinationById} from '@/lib/catalogue';
import PackageBrowser from '@/components/PackageBrowser';
import {pageMetadata} from '@/lib/seo';
export const metadata=pageMetadata('/packages','Holiday Packages | HolidaysYatri',
  'Compare holiday packages for Shimla, Manali, Dalhousie, Srinagar, Kasol and Manikaran Sahib by destination, duration and budget. Request a personalised quote.');
export default async function Packages({searchParams}:{searchParams:Promise<{destination?:string}>}){
  const {destination}=await searchParams;
  const initial=destinationById(destination)?.id??'';
  return <div className="wrap hy-page">
    <div className="hy-heading"><small>HolidaysYatri / Handpicked stays</small>
      <h1>Holiday packages</h1>
      <p>From cedar trails to quiet mornings on Dal Lake. Compare local stays, sightseeing and private transfers for two or more travellers.</p>
    </div>
    <DestinationLinks/>
    <PackageBrowser key={initial} initial={initial}/>
    <Link className="hy-tour-link" href="/tour-packages">Browse custom tours and travel styles →</Link>
  </div>
}
