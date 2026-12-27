import {consultationDetails} from '../consultation.ts';
import {validateContactDetails} from '../contact-validation.ts';
import {validateTrip,validPhone,businessDate} from '../booking.ts';
import type {BookingType,TripDetails} from '../types';
import {fleet,hotels,destinations,tours} from '../catalogue.ts';
// Also accept the previous category labels from forms opened before deployment.
const cabNames=new Set([...fleet.map(item=>item.name),'Sedan','Premium Cars']);
export const statuses=['New','Contacted','Quotation Sent','Confirmed','Completed','Cancelled'] as const;
export type Status=typeof statuses[number];
export type Enquiry={type:BookingType|'contact';name:string;phone:string;email:string;selected:string;details:Record<string,string>};
export function normalizePhone(v:string){return v.replace(/\D/g,'');}
export function indiaDate(now=new Date()){return businessDate(now);}
const isRecord=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown,max=100)=>typeof v==='string'&&v.trim().length<=max?v.trim():'';
export function validateEnquiry(raw:unknown,today=indiaDate()):Enquiry{
 if(!isRecord(raw)||typeof raw.type!=='string'||!['cab','hotel','tour','contact'].includes(raw.type))throw Error('Invalid enquiry type.');
 const type=raw.type as Enquiry['type'];const name=text(raw.name,100), phone=text(raw.phone,40), email=text(raw.email,254);
 if(name.length<2||!validPhone(phone))throw Error('Enter a valid name and phone number.');
 if(raw.email && (!email||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)))throw Error('Enter a valid email address.');
 if(raw.consent!==true)throw Error('Consent is required to process your enquiry.');
 if(raw.website)throw Error('Unable to accept this enquiry.');
 if(!isRecord(raw.details))throw Error('Missing enquiry details.');
 const source=raw.details;const selected=text(raw.selected,100);const allowed=type==='hotel'?hotels:type==='tour'?[...destinations,...tours]:[];
 if(raw.selected && (!selected||!(type==='cab'?cabNames.has(selected):allowed.some(x=>x.name===selected))))throw Error('Select a valid travel category.');
 let details:Record<string,string>={};
 if(type==='contact'){details=source.consultation===true?consultationDetails(source,phone,email,today):validateContactDetails(source);}
 else {
 const keys=type==='cab'?['pickup','drop','date','time','passengers','tripType','returnDate','vehiclePreference']:type==='hotel'?['destination','date','checkout','rooms','passengers','children','hotelPreference','requirements','hotelId','planId','nightlyPrice']:['pickup','destination','date','days','passengers','travelCategory','hotelRequired','cabRequired','vehiclePreference','requirements','budget','packageType'];
 for(const key of keys){const limit=key==='requirements'?2000:100; if(source[key]!==undefined&&(typeof source[key]!=='string'||(source[key] as string).length>limit))throw Error('Invalid travel details.');details[key]=text(source[key],limit);}
 if(type==='cab'&&!['One way','Round trip','Local','Outstation','Airport transfer'].includes(details.tripType))throw Error('Choose a valid journey type.');
 if(type==='cab'&&details.tripType!=='Round trip')delete details.returnDate;
 if(type==='cab'&&details.tripType==='Local')delete details.drop;
 if(type==='tour'&&(!details.vehiclePreference||details.cabRequired==='Not required'))delete details.vehiclePreference;
 if(details.vehiclePreference&&!cabNames.has(details.vehiclePreference))throw Error('Choose a valid vehicle preference.');
 if(type==='cab')details.vehiclePreference=details.vehiclePreference||selected;
 if(type==='hotel'){if(details.hotelPreference&&!hotels.some(x=>x.name===details.hotelPreference))throw Error('Choose a valid hotel preference.');details.hotelPreference=details.hotelPreference||selected;}
 if(type==='tour'){if(details.packageType&&!tours.some(x=>x.name===details.packageType))throw Error('Choose a valid package type.');details.packageType=details.packageType||(tours.some(x=>x.name===selected)?selected:'');}
 if(type==='tour'&&(!['Family','Couple','Friends','Group'].includes(details.travelCategory)||!['Not decided','Required','Not required'].includes(details.hotelRequired)||!['Not decided','Required','Not required'].includes(details.cabRequired)))throw Error('Choose valid tour preferences.');
 const issue=validateTrip(type,details as unknown as TripDetails,today);if(issue)throw Error(issue);
 }
 return {type,name,phone:normalizePhone(phone),email,selected:type==='cab'?details.vehiclePreference:type==='hotel'?details.hotelPreference:type==='tour'&&tours.some(x=>x.name===selected)?details.packageType:selected,details};
}
