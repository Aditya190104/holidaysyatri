import type {DatabaseSync} from 'node:sqlite';
import {allPackages} from '../packages.ts';
import {tiers,transport,meals,calculate,starting,summary,type Option} from '../package-options.ts';
import type {Enquiry} from './validation.ts';

export function options(db:DatabaseSync,slug:string,admin=false):Option[]{
  const rows=db.prepare('SELECT tier,config,version FROM package_options WHERE slug=?').all(slug);
  if(!rows.length && !admin) return tiers.map(tier=>({
    tier,name:'',description:'',facilities:'',hotel:null,extra:0,rates:{},photos:[],enabled:true,version:'request'
  }));
  return rows.map(row=>{
    const config=JSON.parse(String(row.config)) as Option;
    const photos=db.prepare('SELECT id FROM package_photos WHERE slug=? AND tier=? ORDER BY rowid').all(slug,String(row.tier)).map(r=>String(r.id));
    return {...config,photos,version:String(row.version)};
  }).filter(o=>admin||o.enabled).sort((a,b)=>tiers.indexOf(a.tier)-tiers.indexOf(b.tier));
}

export function parseOption(form:FormData){
  const field=(key:string)=>String(form.get(key)??'').trim();
  const trip=allPackages.find(t=>t.slug===field('slug'));
  const tier=field('tier'),enabled=field('enabled')==='on';
  if(!trip||!tiers.includes(tier)) throw Error('Select a package and hotel category.');
  function amount(key:string){
    const n=field(key);
    if(!n)return null;
    if(!/^-?\d{1,7}$/.test(n))throw Error('Use whole rupee adjustments up to seven digits.');
    return Number(n);
  }
  const name=field('name'),description=field('description'),facilities=field('facilities');
  if(name.length>100||description.length>500||facilities.length>500)throw Error('Shorten the property details.');
  const rates=Object.fromEntries(meals.map(m=>[m,amount(m)]));
  const hotel=amount('hotel');
  if(enabled&&(hotel===null||!meals.some(m=>rates[m]!==null)))throw Error('Set a hotel adjustment and at least one meal adjustment before publishing.');
  const config={tier,name,description,facilities,hotel,extra:amount('extra')??0,rates,enabled};
  for(const m of meals){
    const q=calculate(starting(trip),{...config,photos:[],version:''},m);
    if(q&&q.price<=0)throw Error('Each final price must be positive.');
  }
  return {slug:trip.slug,config};
}

// Rebuild all monetary fields from the current published configuration.
export function applyPackage(db:DatabaseSync,input:Enquiry,raw:Record<string,unknown>){
  const trip=allPackages.find(t=>t.slug===raw.packageId);
  const d=input.details;
  if(!trip||input.type!=='tour'||trip.destination!==d.destination||input.selected!==trip.destination)return false;
  const option=options(db,trip.slug).find(o=>o.tier===raw.tier&&o.version===raw.version);
  if(typeof raw.meal!=='string'||typeof raw.vehicle!=='string')return false;
  const meal=raw.meal,vehicle=raw.vehicle;
  if(!option||!meals.includes(meal)||!transport.includes(vehicle)||Number(d.passengers)<2)return false;
  const base=starting(trip),q=calculate(base,option,meal);
  if((!q&&option.version!=='request')||base!==raw.base||raw.price!==(q?.price??null))return false;
  const selection={option,meal,vehicle,date:d.date,count:d.passengers};
  const text=summary(trip,base,selection);
  Object.assign(d,{packageId:trip.slug,packageName:trip.title,days:String(trip.nights+1),duration:trip.duration,
    hotelCategory:option.tier,hotelName:option.name,mealPlan:meal,transport:vehicle,
    pickup:'pickup' in trip?trip.pickup:'To be agreed',hotelRequired:'Required',cabRequired:'price' in trip?'Required':'Not decided',
    packageType:'',baseINR:String(base),hotelAdjustment:String(q?.hotel??''),mealAdjustment:String(q?.meal??''),
    otherAdjustment:String(q?.extra??''),perPersonINR:String(q?.price??''),totalINR:q?(q.price*Number(d.passengers)).toFixed(2):'',
    breakdown:text,requirements:text+(d.requirements?'\nGuest notes: '+d.requirements:'')});
  return true;
}
