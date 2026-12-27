export const businessPhone = '+91 8803200035';
export const businessTel = 'tel:+918803200035';
export const businessWhatsApp = 'https://wa.me/918803200035';
// Business base only. This describes neither a visiting address nor a service radius.
export const businessLocation={
  '@type':'City',name:'Ludhiana',
  containedInPlace:{'@type':'State',name:'Punjab',containedInPlace:{'@type':'Country',name:'India'}}
};
export const ludhianaWhatsApp=businessWhatsApp+'?text='+encodeURIComponent(
  'Hello HolidaysYatri by V Cabs, I’m enquiring about your Ludhiana cab service. Can you check availability for this journey?\nFrom: \nTo: \nDate and time: \nPassengers and luggage: '
);
export function socialUrl(value:string|undefined,hosts:string[]){if(!value)return null;try{const u=new URL(value);return u.protocol==='https:'&&hosts.includes(u.hostname)&&u.pathname!=='/'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function socials(){return [{name:'WhatsApp',url:businessWhatsApp},{name:'Instagram',url:'https://www.instagram.com/holidaysyatribyvcabs/'},{name:'Facebook',url:socialUrl(process.env.BUSINESS_FACEBOOK,['facebook.com','www.facebook.com','fb.com'])}];}
export function verifiedEmail(value:string|undefined){const email=value?.trim()??'';return email.length<=254&&/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(email)?email:null;}
export function mapEmbedUrl(value:string|undefined){if(!value)return null;try{const u=new URL(value);return u.origin==='https://www.google.com'&&u.pathname==='/maps/embed'&&!!u.searchParams.get('pb')&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function businessContact(){const address=process.env.BUSINESS_ADDRESS?.trim()||null;return {email:verifiedEmail(process.env.BUSINESS_EMAIL) ?? 'avtarshinh@gmail.com',address,map:address?mapEmbedUrl(process.env.BUSINESS_MAP_EMBED_URL):null};}
