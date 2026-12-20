import {fleet} from './catalogue.ts';
import type {PackageListing} from './packages.ts';
import {priceFor} from './package-offers.ts';

export const tiers=['2-Star Hotel — Budget','3-Star Hotel — Comfort','4-Star Hotel — Premium'];
export const meals=['Room Only','Breakfast Included','All Meals Included'];
export const mealNotes=['No meals','Breakfast only','Breakfast, lunch and dinner'];
export const transport=['No vehicle preference',...fleet.map(v=>v.name)];
export type Option={
  tier:string; name:string; description:string; facilities:string;
  hotel:number|null; extra:number; rates:Record<string,number|null>;
  photos:string[]; enabled:boolean; version:string;
};
export type Selection={option:Option; meal:string; vehicle:string; date:string; count:string};
export const money=(n:number)=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN');
export const difference=(n:number)=>(n>0?'+':'')+money(n);
export function starting(t:PackageListing,now=Date.now()){
  return 'price' in t?priceFor(t,now).price:t.proposedPrice;
}
export function basis(t:PackageListing){
  return 'price' in t?t.hotel+' hotel · '+t.meals+' · Private cab · Twin sharing':'Proposed estimate · Inclusions and sharing subject to confirmation';
}
export function calculate(base:number,o:Option,meal:string){
  const adjustment=o.rates[meal];
  if(o.hotel==null||adjustment==null)return null;
  const delta=o.hotel+adjustment+o.extra;
  return {base,hotel:o.hotel,meal:adjustment,extra:o.extra,delta,price:Math.round((base+delta)*100)/100};
}
export function breakdown(base:number,s:Selection){
  const q=calculate(base,s.option,s.meal);
  if(!q)return 'Starting estimate '+money(base)+' per person · Customized rate on request';
  return ['Base '+money(base),'Hotel '+difference(q.hotel),'Meals '+difference(q.meal),
    ...(q.extra?['Other charges '+difference(q.extra)]:[]),money(q.price)+' per person',
    money(q.price*Number(s.count))+' for '+s.count+' traveller(s)'].join(' · ');
}
export function summary(t:PackageListing,base:number,s:Selection){
  return [t.destination+' — '+t.title+' ('+t.duration+')',s.option.tier,s.option.name,s.meal,
    'Transport preference: '+s.vehicle,s.date&&'Travel date: '+s.date,'Travellers: '+s.count,
    breakdown(base,s),'price' in t?'Twin sharing':'Proposed estimate · Pending approval'].filter(Boolean).join('\n');
}
