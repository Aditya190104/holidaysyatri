import type {MetadataRoute} from 'next';
import {pages} from '@/lib/pages';
import {fleet,hotels,tours} from '@/lib/catalogue';
import {allPackages} from '@/lib/packages';
import {guides} from '@/lib/destination-guides';
import {galleryPaths} from '@/lib/gallery';
import {origin,excludedSections} from '@/lib/seo';

export default function sitemap():MetadataRoute.Sitemap {
  const paths=['/','/packages','/cab-service-ludhiana','/himachal-tour-packages',
    ...galleryPaths.map(path=>'/gallery/'+path.join('/')),
    ...Object.keys(guides).map(id=>'/packages/'+id),
    ...allPackages.map(t=>'/packages/'+t.slug),
    ...Object.keys(pages).filter(id=>!excludedSections.includes(id)).map(id=>'/'+id),
    ...Object.entries({fleet,hotels,'tour-packages':tours}).flatMap(([base,items])=>items.map(item=>'/'+base+'/'+item.id))
  ];
  return paths.map(path=>({url:origin+path}));
}
