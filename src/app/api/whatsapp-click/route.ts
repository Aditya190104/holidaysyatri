import {recordAction} from '@/lib/server/actions';

export function POST(req:Request){
  if(!process.env.APP_ORIGIN||req.headers.get('origin')!==process.env.APP_ORIGIN)
    return new Response(null,{status:403});
  const page=req.headers.get('x-travel-page');
  if(!page||page.length>100)return new Response(null,{status:400});
  recordAction(req,'whatsapp_click',page);
  return new Response(null,{status:204});
}
