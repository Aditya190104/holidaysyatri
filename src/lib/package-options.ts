import {fleet} from './catalogue.ts';
import type {PackageListing} from './packages.ts';
import {priceFor} from './package-offers.ts';

export const tiers=['2-Star Hotel — Budget','3-Star Hotel — Comfort','4-Star Hotel — Premium'];
export const meals=['Room Only','Breakfast Included','All Meals Included'];
export const mealNotes=['No meals','Breakfast only','Breakfast, lunch and dinner'];
export const transport=['No vehicle preference',...fleet.map(v=>v.name)];
export const categories=[
  {title:'2-Star Budget Hotel',description:'Affordable and basic accommodation.'},
  {title:'3-Star Comfort Hotel',description:'More comfortable accommodation with additional facilities.'},
  {title:'4-Star Luxury Hotel',description:'Premium accommodation and facilities.'}
];
export const costFields={
  core:'Other package components per person (exclude hotel, meals and taxi)',
  taxi:'Taxi per person for the trip', nightly:'Minimum room rate per night', maximum:'Maximum room rate per night',
  breakfast:'Breakfast per guest per serving', lunch:'Lunch per guest per serving',
  dinner:'Dinner per guest per serving', breakfasts:'Breakfasts per guest',
  lunches:'Lunches per guest', dinners:'Dinners per guest', other:'Extra charges per person for the trip'
};
export type CostKey=keyof typeof costFields;
export type Costs=Partial<Record<CostKey,number>> & {unit:'room'|'person'; nights:number};
export function mealRates(c:Costs,active:string[]){
  const b=c.breakfast!=null&&c.breakfasts?c.breakfast*c.breakfasts:null;
  const all=b!=null&&c.lunch!=null&&c.lunches&&c.dinner!=null&&c.dinners?
    b+c.lunch*c.lunches+c.dinner*c.dinners:null;
  return Object.fromEntries(meals.map((m,i)=>[m,active.includes(m)?[0,b,all][i]:null]));
}
export type Option={
  costs?:Costs; active?:string[];
  tier:string; name:string; description:string; facilities:string;
  hotel:number|null; extra:number; rates:Record<string,number|null>;
  photos:string[]; enabled:boolean; version:string;
};
export type Selection={option:Option; meal:string; vehicle:string; date:string; count:string};
export const money=(n:number)=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN');
export const range=(low:number,high=low)=>low===high?money(low):money(low)+'–'+money(high);
export const pending=(c?:Costs)=>!!c&&(c.core==null||c.taxi==null||c.other==null);
export const difference=(n:number)=>(n>0?'+':'')+money(n);
export function starting(t:PackageListing,now=Date.now()){
  return 'price' in t?priceFor(t,now).price:t.proposedPrice;
}
export function basis(t:PackageListing){
  return 'price' in t?t.hotel+' hotel · '+t.meals+' · Private cab · Twin sharing':'Proposed estimate · Inclusions and sharing subject to confirmation';
}
export function calculate(base:number,o:Option,meal:string,guests=2){
  const adjustment=o.rates[meal];
  if(!Number.isInteger(guests)||guests<2||guests>100)return null;
  const c=o.costs;
  if(c){
    if(c.nightly==null||(c.maximum??c.nightly)<c.nightly||(meal&&adjustment==null))return null;
    const rooms=Math.ceil(guests/2);
    const lodging=c.nightly*c.nights*(c.unit==='room'?rooms:guests);
    const food=meal?adjustment??0:0;
    const lodgingMax=(c.maximum??c.nightly)*c.nights*(c.unit==='room'?rooms:guests);
    const fixed=((c.core??0)+(c.taxi??0)+food+(c.other??0))*guests;
    const total=lodging+fixed,totalMax=lodgingMax+fixed,priceMax=Math.round(totalMax*100/guests)/100;
    const price=Math.round(total*100/guests)/100;
    return {base,hotel:lodging/guests,meal:food,extra:c.other??0,delta:price-base,price,priceMax,total,totalMax,rooms,lodging,lodgingMax};
  }
  // Previously approved whole-trip differences already account for bundled costs.
  if(o.hotel==null||adjustment==null)return null;
  const delta=o.hotel+adjustment+o.extra;
  const price=Math.round((base+delta)*100)/100;
  return {base,hotel:o.hotel,meal:adjustment,extra:o.extra,delta,price,priceMax:price,total:price*guests,totalMax:price*guests,rooms:null,lodging:null,lodgingMax:null};
}
export function priceLines(base:number,s:Selection){
  const n=Number(s.count),q=calculate(base,s.option,s.meal,n);
  if(!q)return ['Starting estimate '+money(base)+' per person','Customized rate on request'];
  const c=s.option.costs;
  const lines=c?[
    c.core==null?'Other trip costs pending confirmation':'Trip components '+money(c.core*n),
    c.taxi==null?'Taxi pending confirmation':'Taxi '+money(c.taxi*n),
    'Hotel '+range(c.nightly!,c.maximum)+' per '+c.unit+' × '+c.nights+' night(s) × '+(c.unit==='room'?q.rooms+' room(s), twin sharing':n+' guests')+' = '+range(q.lodging!,q.lodgingMax!),
    ...(!s.meal?['Before meals']:s.meal===meals[0]?['Meals ₹0']:(s.meal===meals[1]?['breakfast'] as const:['breakfast','lunch','dinner'] as const).map(k=>{
      const qty=c[(k+'s') as CostKey]!,rate=c[k]!;
      return k[0].toUpperCase()+k.slice(1)+' '+money(rate)+' × '+qty+' × '+n+' guests = '+money(rate*qty*n);
    })),
    c.other==null?'Extras pending confirmation':'Extras '+money(q.extra*n)
  ]:['Base '+money(base),'Hotel '+difference(q.hotel),'Meals '+difference(q.meal),...(q.extra?['Other charges '+difference(q.extra)]:[])];
  return [...lines,(pending(c)?'Estimated subtotal ':'Estimated total ')+range(q.price,q.priceMax)+' per person',range(q.total,q.totalMax)+' for '+s.count+' travellers'];
}
export function breakdown(base:number,s:Selection){return priceLines(base,s).join(' · ');}
export function summary(t:PackageListing,base:number,s:Selection){
  return [t.destination+' — '+t.title+' ('+t.duration+')',s.option.tier,s.option.name,s.meal,
    'Transport preference: '+s.vehicle,s.date&&'Travel date: '+s.date,'Travellers: '+s.count,
    breakdown(base,s),'price' in t?'Twin sharing':'Proposed estimate · Pending approval'].filter(Boolean).join('\n');
}
