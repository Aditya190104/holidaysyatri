import type {Metadata} from 'next';

export const origin='https://www.holidaysyatri.in';
export const brand='HolidaysYatri by V Cabs';
export const homeSeoTitle='HolidaysYatri by V Cabs – Himachal Tour Packages, Hotels & Cab Booking';

export function pageMetadata(path:string,title:string,description:string,socialTitle=title):Metadata{
  const images=[{url:'/assets/approved-logo.png',width:1778,height:601,alt:brand}];
  return {
    title:{absolute:title},description,alternates:{canonical:path},
    openGraph:{type:'website',siteName:brand,url:path,title:socialTitle,description,images},
    twitter:{card:'summary_large_image',title:socialTitle,description,images}
  };
}
