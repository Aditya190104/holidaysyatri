import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingContact from '@/components/FloatingContact';
import './globals.css';
import './packages.css';
import './journey.css';
import './consultation.css';
import Consultation from '@/components/Consultation';
export const metadata:Metadata={title:{default:'HolidaysYatri.in by V Cabs | Go Further. Travel Better.',template:'%s | HolidaysYatri.in'},metadataBase:new URL('https://www.holidaysyatri.in'),description:'Plan cab journeys, hotel stays and tailor-made holidays with HolidaysYatri by V Cabs. Request a personalised quotation.',openGraph:{type:'website',siteName:'HolidaysYatri by V Cabs',images:[{url:'/assets/approved-logo.png',width:1778,height:601,alt:'HolidaysYatri by V Cabs'}]},robots:{index:process.env.ALLOW_INDEXING==='true',follow:process.env.ALLOW_INDEXING==='true'}};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to content</a><Navbar/><main id="main-content">{children}</main><FloatingContact/><Footer/><Consultation/></body></html>}
