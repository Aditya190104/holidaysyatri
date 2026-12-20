import type {Database} from './turso.ts';
import {hotels} from '../catalogue.ts';
import {plans,nightlyRate,priceLabel,type HotelRate} from '../hotel-plans.ts';

export async function hotelRates(db:Database) {
  return await db.prepare('SELECT id,name,destination,category,base,lunch,allMeals,photoVersion FROM hotel_rates ORDER BY destination,name').all() as HotelRate[];
}

export function parseRate(form:FormData) {
  function field(key:string) {
    const value=form.get(key);
    return typeof value==='string' ? value.trim() : '';
  }
  function amount(key:string) {
    const value=field(key);
    if(!value) return null;
    if(!/^[1-9]\d{0,7}$/.test(value)) throw Error('Enter positive whole rupee amounts up to eight digits.');
    return Number(value);
  }
  const name=field('name'),destination=field('destination'),category=field('category');
  if(!name || name.length>100 || !destination || destination.length>100 || !hotels.some(h=>h.name===category))
    throw Error('Enter a hotel, destination and valid category.');
  const base=amount('base'),lunch=amount('lunch'),allMeals=amount('allMeals');
  if(!base) throw Error('Enter a room rate per person.');
  if(lunch && allMeals && allMeals<=lunch) throw Error('All Meals must cost more than Breakfast + Lunch.');
  return {name,destination,category,base,lunch,allMeals};
}

export async function applyHotelQuote(db:Database,d:Record<string,string>) {
  if(!d.planId && !d.hotelId && !d.nightlyPrice) return true; // Existing custom enquiries
  const plan=plans.find(p=>p.id===d.planId);
  if(!plan) return false;
  let amount=null;
  if(d.hotelId) {
    const hotel=(await hotelRates(db)).find(h=>h.id===d.hotelId);
    if(!hotel || hotel.destination!==d.destination || hotel.category!==d.hotelPreference) return false;
    amount=nightlyRate(hotel,plan);
    if(amount===null) return false;
    d.hotelName=hotel.name;
  }
  if(d.nightlyPrice!==String(amount??'')) return false;
  d.mealPlan=plan.name;
  d.indicativeRate=priceLabel(amount);
  return true;
}
