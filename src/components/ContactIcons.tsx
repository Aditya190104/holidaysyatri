import icons from '@/lib/social-icons.json';
export type ContactIconName='phone'|'email'|'whatsapp'|'pin'|'arrow';
export function ContactIcon({name}:{name:ContactIconName}){
 if(name==='whatsapp'){const icon=icons.WhatsApp;return <svg width="24" height="24" viewBox={`0 0 ${icon.width} ${icon.height}`} aria-hidden="true" focusable="false"><path fill="currentColor" d={icon.path}/></svg>}
 return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{name==='phone'?<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.69 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.26a2 2 0 0 1 2.11-.45c.91.33 1.85.56 2.81.69A2 2 0 0 1 22 16.92z"/>:name==='email'?<><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></>:name==='pin'?<><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></>:<><path d="M5 12h14m-6-6 6 6-6 6"/></>}</svg>
}
