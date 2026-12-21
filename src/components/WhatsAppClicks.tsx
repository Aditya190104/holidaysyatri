'use client';
import {useEffect} from 'react';
import {businessWhatsApp} from '@/lib/business';

export default function WhatsAppClicks(){
  useEffect(()=>{
    function click(event:MouseEvent){
      if(navigator.doNotTrack==='1'||location.pathname.startsWith('/admin'))return;
      const link=event.target instanceof Element?event.target.closest('a'):null;
      if(!link||link.href.split('?')[0]!==businessWhatsApp)return;
      void fetch('/api/whatsapp-click',{method:'POST',keepalive:true,credentials:'omit',
        referrerPolicy:'no-referrer',headers:{'x-travel-page':location.pathname}}).catch(()=>{});
    }
    document.addEventListener('click',click,true);
    return ()=>document.removeEventListener('click',click,true);
  },[]);
  return null;
}
