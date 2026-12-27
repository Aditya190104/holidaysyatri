import {DestinationLinks} from '@/components/DestinationPackages';
import {Breadcrumbs} from '@/components/PackageTrail';
import Link from 'next/link';
import {destinationById} from '@/lib/catalogue';
import PackageBrowser from '@/components/PackageBrowser';
import {pageMetadata} from '@/lib/seo';
export const metadata=pageMetadata('/packages','Himachal & Kashmir Tour Packages | HolidaysYatri',
  'Compare holiday packages for Shimla, Manali, Dalhousie, Srinagar, Kasol and Manikaran Sahib by destination, duration and budget. Request a personalised quote.');
export default async function Packages({searchParams}:{searchParams:Promise<{destination?:string}>}){
  const {destination}=await searchParams;
  const initial=destinationById(destination)?.id??'';
  return <div className="wrap hy-page">
    <Breadcrumbs links={[['Home','/'],['Holiday packages','/packages']]}/>
    <div className="hy-heading">
      <h1>Holiday packages</h1>
      <p>Compare Himachal and Kashmir trips by nights and budget per person. Check where each itinerary starts before arranging your journey to the pickup point.</p>
    </div>
    <Link className="hy-tour-link" href="/himachal-tour-packages">Compare Himachal trips by pickup point and nights →</Link>
    <DestinationLinks/>
    <PackageBrowser key={initial} initial={initial}/>
    <Link className="hy-tour-link" href="/tour-packages">Browse custom tours and travel styles →</Link>
  </div>
}
