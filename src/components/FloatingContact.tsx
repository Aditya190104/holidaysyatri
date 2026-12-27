'use client';
import {usePathname} from 'next/navigation';
import {ludhianaWhatsApp,businessPhone,businessTel,businessWhatsApp} from '@/lib/business';
import {ContactIcon} from './ContactIcons';
export default function FloatingContact(){
 const pathname=usePathname();
 return <aside className="floating-contact" aria-label="Quick contact"><a className="floating-action floating-whatsapp" href={pathname==='/cab-service-ludhiana'?ludhianaWhatsApp:businessWhatsApp} target="_blank" rel="noopener noreferrer" aria-label={`Chat with HolidaysYatri on WhatsApp at ${businessPhone} (opens in a new tab)`} title="Chat on WhatsApp"><ContactIcon name="whatsapp"/></a><a className="floating-action floating-call" href={businessTel} aria-label={`Call HolidaysYatri at ${businessPhone}`} title={`Call ${businessPhone}`}><ContactIcon name="phone"/></a></aside>}
