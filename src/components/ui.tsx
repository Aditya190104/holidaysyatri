import QuoteLink from './QuoteLink';
import Link from 'next/link';
import type {ReactNode} from 'react';
import type {Listing} from '@/lib/types';
import Photo from './Photo';
export function Button({href,children,variant=''}:{href:string;children:ReactNode;variant?:string}){if(href==='/trip-planner')return <QuoteLink className={`btn ${variant}`}>{children}</QuoteLink>;return <Link href={href} className={`btn ${variant}`}>{children}</Link>}
export function SectionHeading({eyebrow,title,description,action}:{eyebrow:string;title:string;description:string;action?:ReactNode}){return <div className="section-head"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2><p>{description}</p></div>{action}</div>}
export function VehicleModels({models}:{models:string[]}){
  if(!models.length)return null;
  return <div className="vehicle-models">
    <span>{models.length===1?'Model':'Models'}</span>
    <ul>{models.map(model=><li key={model}>{model}</li>)}</ul>
  </div>
}
export function ListingCard({item,base}:{item:Listing;base:string}){const destination=base==='/destinations';const vehicle=base==='/fleet';return <article className={`card ${destination?'destination-card':vehicle?'vehicle-card':''}`}><div className="art"><Photo name={item.photo}/>{!vehicle&&<span className="tag">{destination?'Explore India':'Inspiration only'}</span>}{destination&&<div className="destination-overlay"><span>{item.tags[0]}</span><h3>{item.name}</h3></div>}</div><div className="card-body">{!destination&&<h3>{item.name}</h3>}<p>{item.description}</p>{vehicle?<>{item.tags.length?<VehicleModels models={item.tags}/>:<div className="vehicle-models"><Link href={"/gallery/cars/"+item.id}>View vehicle photos →</Link></div>}<small className="vehicle-note">{item.photo==='suv'?'Ertiga pictured · Listed under Premium & Family Cars':'Model subject to availability'}</small></>:<div className="meta">{(destination?item.tags.slice(1):item.tags).map(tag=><span key={tag}>{tag}</span>)}</div>}<div className="card-bottom"><Button href={(destination?'/packages':base)+'/'+item.id} variant="outline">{destination?item.name+' packages':base==='/hotels'?'Request Hotel Quote':base==='/tour-packages'?'Request Custom Package':'Request Quote'} ↗</Button></div></div></article>}
export function ListingGrid({items,base,balanced=false}:{items:Listing[];base:string;balanced?:boolean}){return <div className={`cards${base==='/fleet'?' vehicle-grid':''}${items.length===4?' four-grid':balanced&&items.length===5?' balanced-grid':''}`}>{items.map(item=><ListingCard key={item.id} item={item} base={base}/>)}</div>}
export function PageIntro({title,description}:{title:string;description:string}){return <div className="page-intro"><div className="wrap"><div className="eyebrow">HolidaysYatri.in · By V Cabs</div><h1>{title}</h1><p>{description}</p></div></div>}
