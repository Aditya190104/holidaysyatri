import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import WhatsAppClicks from '@/components/WhatsAppClicks';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingContact from '@/components/FloatingContact';
import './globals.css';
import './packages.css';
import './journey.css';
import './consultation.css';
import './mobile.css';
import Consultation from '@/components/Consultation';
import {origin,brand,indexingEnabled} from '@/lib/seo';
export const viewport={themeColor:'#0c2358',viewportFit:'cover' as const};
export const metadata:Metadata={
  metadataBase:new URL(origin),
  title:{default:brand,template:'%s | HolidaysYatri'},
  icons:{
    icon:[{url:'/favicon.ico',type:'image/x-icon',sizes:'16x16 32x32 48x48'},
      ...[16,32,48].map(size=>({url:'/favicon-'+size+'.png',type:'image/png',sizes:size+'x'+size}))],
    apple:'/apple-touch-icon.png'
  },
  robots:{index:indexingEnabled(),follow:indexingEnabled()}};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="en"><body><a className="skip-link" href="#main-content">Skip to content</a><Navbar/><main id="main-content">{children}</main><FloatingContact/><Footer/><WhatsAppClicks/><Consultation/></body></html>}
