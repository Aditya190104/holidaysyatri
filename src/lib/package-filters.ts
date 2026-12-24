import {allPackages} from './packages.ts';
import {priceFor} from './package-offers.ts';

function sortedOptions(values:number[]){
  return [...new Set(values)].sort((a,b)=>a-b);
}

export function packageFilters(place:string, nights:string, max:string, now:number){
  const rates=allPackages
    .filter(trip=>!place||trip.place===place)
    .map(trip=>({
      trip,
      price:'proposedPrice' in trip?trip.proposedPrice:priceFor(trip,now).price
    }))
    .sort((a,b)=>a.price-b.price);
  const withinBudget=rates.filter(({price})=>!max||price<=Number(max));
  const hasDuration=({trip}:typeof rates[number])=>!nights||trip.nights===Number(nights);
  const durationRates=rates.filter(hasDuration);
  const prices=durationRates.map(r=>r.price);
  // Keep a chosen ceiling visible even if narrowing the duration removes its source trip.
  if(max&&prices[0]<=Number(max)&&rates.some(r=>r.price===Number(max)))prices.push(Number(max));
  return {
    budgets:sortedOptions(prices),
    durations:sortedOptions(withinBudget.map(r=>r.trip.nights)),
    matches:withinBudget.filter(hasDuration).map(r=>r.trip),
    minimum:durationRates[0]?.price
  };
}
