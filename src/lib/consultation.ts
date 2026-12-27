import {businessDate,validDate,validPhone} from './booking.ts';
import {destinations,fleet} from './catalogue.ts';
import {allPackages as packages} from './packages.ts';

export const choices=[...destinations.map(d=>d.name),'Other'];

export function consultationDetails(source:Record<string,unknown>,phone:string,email:string,today=businessDate()){
  const field=(key:string)=>typeof source[key]==='string'?source[key].trim():'';
  const destination=field('destination'),date=field('date'),passengers=field('passengers');
  const other=field('other'),notes=field('requirements'),slug=field('packageId');
  const vehicle=field('vehiclePreference');
  if(vehicle&&!fleet.some(item=>item.name===vehicle))throw Error('Choose a valid vehicle preference.');
  const digits=phone.replace(/\D/g,'');
  if(!validPhone(phone)||(!phone.startsWith('+')&&!/^(?:91)?[6-9]\d{9}$/.test(digits))||
    (phone.startsWith('+91')&&!/^91[6-9]\d{9}$/.test(digits)))throw Error('Enter a valid Indian mobile number or include your international country code with +.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Enter a valid email address.');
  if(!choices.includes(destination))throw Error('Choose your destination.');
  if(destination==='Other'&&(!other||other.length>100||/[\r\n]/.test(other)))throw Error('Enter your preferred destination.');
  if(!validDate(date)||date<today)throw Error('Choose today or a later travel date.');
  if(!/^[1-9]\d?$|^100$/.test(passengers))throw Error('Enter 1 to 100 travellers.');
  if(notes.length>1200)throw Error('Use up to 1,200 characters for additional requirements.');
  const trip=packages.find(t=>t.slug===slug);
  if(slug&&trip?.destination!==destination)throw Error('Check the package destination.');
  const place=destination==='Other'?other:destination;
  return {
    subject:'Consultation · '+(trip?.title||place),
    message:[trip&&'Package: '+trip.title+' ('+trip.duration+')','Destination: '+place,
      'Travel date: '+date,'Travellers: '+passengers,vehicle&&'Vehicle preference: '+vehicle,notes&&'Requirements: '+notes].filter(Boolean).join('\n')
  };
}
