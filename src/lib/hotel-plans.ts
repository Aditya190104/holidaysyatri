export const plans = [
  {id:'room', name:'Room Only', meals:0, hint:'Room rate'},
  {id:'lunch', name:'Breakfast + Lunch', meals:2, hint:'+₹500–₹700'},
  {id:'allMeals', name:'All Meals Included', meals:3, hint:'+₹900–₹1,200'}
] as const;

export type HotelRate = {
  id:string; name:string; destination:string; category:string;
  base:number; lunch:number|null; allMeals:number|null; photoVersion:string;
};
export type Plan = typeof plans[number];
export function nightlyRate(hotel:HotelRate, plan:Plan) {
  const extra = plan.id==='room' ? 0 : hotel[plan.id];
  return extra===null ? null : hotel.base + extra;
}
export function priceLabel(amount:number|null) {
  return amount===null ? 'Quote on request' : '₹'+amount.toLocaleString('en-IN')+' per person per night';
}
