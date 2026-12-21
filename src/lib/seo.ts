import type {Metadata} from 'next';

export const origin='https://www.holidaysyatri.in';
export const brand='HolidaysYatri by V Cabs';
export const homeSeoTitle='HolidaysYatri by V Cabs – Himachal Tour Packages, Hotels & Cab Booking';

export function pageMetadata(path:string,title:string,description:string,socialTitle=title,photo?:readonly [string|number,string]):Metadata{
  const images=photo?[{url:"/packages/"+photo[0]+".webp",alt:photo[1]}]:[{url:'/assets/approved-logo.png',width:1778,height:601,alt:brand}];
  return {
    title:{absolute:title},description,alternates:{canonical:path},
    openGraph:{type:'website',siteName:brand,url:path,title:socialTitle,description,images},
    twitter:{card:'summary_large_image',title:socialTitle,description,images}
  };
}

// Explicit opt-out wins, even for production. Never index Vercel previews.
export function indexingEnabled(env:NodeJS.ProcessEnv=process.env){
  return env.VERCEL_ENV==='production'?env.ALLOW_INDEXING!=='false':
    !env.VERCEL_ENV&&env.ALLOW_INDEXING==='true';
}
export const excludedSections=['demo-enquiries','track-booking','blogs'];
