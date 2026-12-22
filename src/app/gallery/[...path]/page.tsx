import {notFound} from 'next/navigation';
import Gallery from '@/components/Gallery';
import {collections,galleryPaths} from '@/lib/gallery';
import {pageMetadata} from '@/lib/seo';

type Props={params:Promise<{path:string[]}>};
export const dynamicParams=false;
export function generateStaticParams(){return galleryPaths.map(path=>({path}))}

function resolveGallery(path:string[]){
  const collection=collections.find(c=>c.slug===path[0]);
  const album=collection?.albums.find(a=>a.slug===path[1]);
  if(!collection||path.length>2||(path.length===2&&!album))notFound();
  return {collection,album};
}

export async function generateMetadata({params}:Props){
  const {path}=await params;
  const {collection,album}=resolveGallery(path);
  const item=album??collection;
  return pageMetadata('/gallery/'+path.join('/'),item.title+' Photo Gallery | HolidaysYatri',
    'Browse '+item.title+' photos from HolidaysYatri by V Cabs. '+item.description);
}

export default async function GalleryPage({params}:Props){
  return <Gallery {...resolveGallery((await params).path)}/>;
}
