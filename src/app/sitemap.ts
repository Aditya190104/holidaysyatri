import {allPackages as packages} from '@/lib/packages';
import type {MetadataRoute} from 'next';
import {pages} from '@/lib/pages';
import {fleet,hotels,destinations,tours} from '@/lib/catalogue';
export default function sitemap():MetadataRoute.Sitemap {const base='https://www.holidaysyatri.in';return ['','/packages',...packages.map(t=>'/packages/'+t.slug),...Object.keys(pages).filter(x=>!['demo-enquiries','track-booking','blogs'].includes(x)).map(x=>'/'+x),...Object.entries({fleet,hotels,destinations,'tour-packages':tours}).flatMap(([section,items])=>items.map(x=>`/${section}/${x.id}`))].map(path=>({url:base+path}));}
