import type {Enquiry} from './validation.ts';
export type Kind=Enquiry['type']|'continuation';
// Body-only, positional templates. The actual approved body and language must match exactly.
const heading={cab:'🚗 NEW CAB BOOKING ENQUIRY',hotel:'🏨 NEW HOTEL BOOKING ENQUIRY',tour:'🏔️ NEW TOUR PACKAGE ENQUIRY',contact:'✉️ NEW CONTACT ENQUIRY',continuation:'HOLIDAYSYATRI ENQUIRY — ADDITIONAL DETAILS'};
const fields={cab:['Customer','Phone','Journey','Pickup','Destination','Date','Time','Passengers'],hotel:['Customer','Phone','Destination','Check-in','Check-out','Guests','Rooms'],tour:['Customer','Phone','Destination','Package type','Travel date','Duration','Travellers'],contact:['Customer','Phone'],continuation:['Enquiry category','Enquiry ID','Part','Details']} as const;
export const templateNames:Record<Kind,string>={cab:'hy_cab_enquiry_v1',hotel:'hy_hotel_enquiry_v1',tour:'hy_tour_enquiry_v1',contact:'hy_contact_enquiry_v1',continuation:'hy_enquiry_details_v1'};
export function templateBody(kind:Kind){const labels=kind==='continuation'?[...fields.continuation]:[...fields[kind],'Additional details','Enquiry ID','Submitted (IST)'];return `${heading[kind]}\n\n${labels.map((l,i)=>`${l}: {{${i+1}}}`).join('\n')}\n\n${kind==='continuation'?'Additional information for the enquiry above.':'Please contact the customer for confirmation.'}`;}
const clean=(s:string)=>s.replace(/[\s\u0000-\u001f\u007f]+/g,' ').trim();
const date=(s:string)=>s?new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(s+'T00:00:00Z')):'';
const time=(s:string)=>s?new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:'UTC'}).format(new Date('2000-01-01T'+s+':00Z')).toUpperCase():'';
const stamp=(s:string)=>new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(s));
const extras=(fields:[string,string|undefined][])=>fields.filter(([,v])=>v?.trim()).map(([k,v])=>`${k}: ${clean(v!)}`).join(' | ');
const optional=(e:Enquiry,fields:[string,string|undefined][])=>extras([...fields,['Email',e.email]]);
export function buildCab(e:Enquiry){const d=e.details;return {core:[e.name,e.phone,d.tripType,d.pickup,d.drop||'Local journey',date(d.date),time(d.time),d.passengers],extra:optional(e,[['Return date',date(d.returnDate)],['Vehicle',d.vehiclePreference||e.selected]])};}
export function buildHotel(e:Enquiry){const d=e.details;return {core:[e.name,e.phone,d.destination,date(d.date),date(d.checkout),`${Number(d.passengers)+Number(d.children)} (${d.passengers} adults, ${d.children} children)`,d.rooms],extra:optional(e,[['Hotel',d.hotelName],['Requested plan',d.mealPlan],['Indicative rate',d.indicativeRate],['Hotel preference',d.hotelPreference||e.selected],['Requirements',d.requirements]])};}
export function buildTour(e:Enquiry){const d=e.details;return {core:[e.name,e.phone,d.destination,d.packageType||'Custom package',date(d.date),`${d.days} days`,d.passengers],extra:optional(e,[['Starting city',d.pickup],['Travel category',d.travelCategory],['Hotel requirement',d.hotelRequired],['Cab requirement',d.cabRequired],['Vehicle',d.vehiclePreference],['Budget',d.budget],['Requirements',d.requirements],['Selected destination',e.selected===d.packageType?'':e.selected]])};}
export type Part={kind:Kind;params:string[]};
export function renderPart(p:Part){return templateBody(p.kind).replace(/\{\{(\d+)\}\}/g,(_,i)=>p.params[Number(i)-1]);}
// Conservative 1024 rendered UTF-16 units; split long extras, not truncate. Parameters contain no line breaks.
export function buildParts(e:Enquiry,reference:string,createdAt:string):Part[]{
 const {core,extra}=e.type==='cab'?buildCab(e):e.type==='hotel'?buildHotel(e):e.type==='tour'?buildTour(e):{core:[e.name,e.phone],extra:optional(e,[['Subject',e.details.subject],['Message',e.details.message]])};
 const base=[...core.map(clean),'',reference,stamp(createdAt)];const idx=core.length;
 const part:Part={kind:e.type,params:base};const room=1024-renderPart(part).length;
 if(room<40)throw Error('Core WhatsApp template exceeds size limit.');
 const chars=Array.from(extra);const take=(n:number)=>{let s='';while(chars.length&&s.length+chars[0].length<=n)s+=chars.shift();return s;};
 if(extra.length<=room){base[idx]=extra||'None supplied';return [part];}
 const suffix=' … (continued)';base[idx]=take(room-suffix.length)+suffix;const parts=[part];
 while(chars.length){const p:Part={kind:'continuation',params:[e.type.toUpperCase(),reference,String(parts.length+1),'']};p.params[3]=take(1024-renderPart(p).length);parts.push(p);}
 return parts;
}
