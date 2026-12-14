import type {Holiday,PackageListing} from './packages.ts';

export type Offer={
  status:'draft'|'approved';
  supplierConfirmed:boolean;
  sellingPriceConfirmed:boolean;
  marginConfirmed:boolean;
  verifiedOriginal:number;
  finalPrice:number;
  starts:string;
  ends:string;
  terms:string;
  upTo?:boolean;
};

// Publish only signed-off offers with a verified reference rate. Proposed badges never affect pricing.
const approved:Partial<Record<string,Offer>>={};

export function priceFor(trip:Holiday, now:number, offer=approved[trip.slug]){
  if(offer?.status==='approved' && offer.supplierConfirmed && offer.sellingPriceConfirmed && offer.marginConfirmed && offer.terms.trim()
    && Date.parse(offer.starts)<=now && now<Date.parse(offer.ends)
    && Number.isFinite(offer.verifiedOriginal) && offer.verifiedOriginal>offer.finalPrice && offer.finalPrice>0){
    const original=Math.round(offer.verifiedOriginal*100);
    const sale=Math.round(offer.finalPrice*100);
    const percent=[18,20,25,30].find(n=>sale===Math.round(original*(100-n)/100));
    if(percent && sale>0 && sale<original)return {price:sale/100,amount:'₹'+(sale/100).toLocaleString('en-IN'),
      original:'₹'+(original/100).toLocaleString('en-IN'),big:percent===30&&!offer.upTo,
      badge:(offer.upTo?'Up to ':'')+percent+'% OFF',terms:offer.terms};
  }
  return {price:trip.price,amount:trip.amount,original:'',big:false,badge:'',terms:''};
}

// A live offer takes priority over display-only badges. Never derive a new price here.
export function cardBadge(trip:PackageListing, rate:ReturnType<typeof priceFor>|null, localPreview=false){
  const discount=trip.cardDiscount??(localPreview && 'draftDiscount' in trip?trip.draftDiscount:undefined);
  if(rate?.badge || !discount)return rate??{badge:'',big:false};
  return {badge:discount+'% OFF',big:discount===30};
}

export const hasLivePricing=Object.keys(approved).length>0;
