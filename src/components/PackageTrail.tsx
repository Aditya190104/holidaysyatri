import Link from 'next/link';
import {origin} from '@/lib/seo';
import type {PackageListing} from '@/lib/packages';

export function JsonLd({data}:{data:object}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}

export default function PackageTrail({trip,detail=false}:{trip:PackageListing;detail?:boolean}){
  const links=[['Home','/'],['Holiday packages','/packages'],[trip.destination,'/packages/'+trip.place]];
  if(detail)links.push([trip.title,'/packages/'+trip.slug]);
  return <Breadcrumbs links={links}/>;
}

export function Breadcrumbs({links}:{links:string[][]}){
  return <nav className="trip-trail" aria-label="Breadcrumb">
    {links.map(([label,path],i)=>i===links.length-1?<span key={path} aria-current="page">{label}</span>:<Link key={path} href={path}>{label}</Link>)}
    <JsonLd data={{'@context':'https://schema.org','@type':'BreadcrumbList',
      itemListElement:links.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))}}/>
  </nav>;
}
