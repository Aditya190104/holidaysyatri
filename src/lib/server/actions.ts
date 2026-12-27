import {allPackages} from '../packages.ts';

const paths=new Set(['/','/packages','/contact','/cab-services','/cab-service-ludhiana','/himachal-tour-packages','/hotels','/tour-packages','/destinations',
  ...allPackages.flatMap(t=>['/packages/'+t.place,'/packages/'+t.slug])]);

// Log only the action and a known public path. Never record form values or query strings.
export function recordAction(req:Request,event:'whatsapp_click'|'enquiry_saved',page?:string){
  if(req.headers.get('dnt')==='1'||req.headers.get('sec-gpc')==='1')return;
  let path=page;
  if(!path){
    try{
      const url=new URL(req.headers.get('referer')??'');
      if(url.origin===process.env.APP_ORIGIN)path=url.pathname;
    }catch{return}
  }
  if(path?.startsWith('/admin'))return;
  console.info('[travel-action]',event,path&&paths.has(path)?path:'other');
}
