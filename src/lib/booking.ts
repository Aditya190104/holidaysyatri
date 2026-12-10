import type {BookingType,TripDetails} from "./types";
export function localDate(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
}
export function businessDate(now=new Date()): string {
  return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}
export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0,10) === value;
}
export function validateDates(date: string, end: string | undefined, today = localDate(), allowSameDay = false): string | null {
  if (!validDate(date) || date < today) return 'Choose a valid travel date today or later.';
  if (end !== undefined && (!validDate(end) || (allowSameDay ? end < date : end <= date))) return allowSameDay ? 'Return date must be on or after departure.' : 'Check-out must be after check-in.';
  return null;
}
export function validPhone(value: string): boolean {
  return /^\+?[0-9 ()-]+$/.test(value) && value.replace(/\D/g,'').length >= 7 && value.replace(/\D/g,'').length <= 15;
}
export function parseDemoHistory(raw: string | null) {
  try {
    const data: unknown = JSON.parse(raw || '[]');
    if (!Array.isArray(data)) return [];
    return data.filter((x): x is {id:string;type:'cab'|'hotel'|'tour';created:string} => !!x && typeof x==='object' && typeof x.id==='string' && ['cab','hotel','tour'].includes(x.type) && typeof x.created==='string' && Number.isFinite(Date.parse(x.created))).map(({id,type,created})=>({id,type,created})).slice(0,50);
  } catch { return []; }
}

export function returnDateRequired(type: BookingType, tripType: string): boolean {
  return type === 'cab' && tripType === 'Round trip';
}
export function validateTrip(type: BookingType, d: TripDetails, today = localDate()): string | null {
  const end = type === 'hotel' ? d.checkout : returnDateRequired(type,d.tripType) ? d.returnDate : undefined;
  const dateError = validateDates(d.date,end,today,type==='cab');
  if (dateError) return dateError;
  if (type==='cab' && (!d.pickup.trim() || (d.tripType!=='Local' && !d.drop.trim())) || type!=='cab' && !d.destination.trim() || type==='tour' && !d.pickup.trim()) return 'Enter the required journey locations.';
  if (type==='cab' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time)) return 'Choose a valid travel time.';
  const integerIn = (value:string,min:number,max:number) => /^\d+$/.test(value) && Number(value)>=min && Number(value)<=max;
  if (!integerIn(d.passengers,1,100)) return 'Choose between 1 and 100 travellers or adults.';
  if (type==='hotel' && (!integerIn(d.rooms,1,20) || !integerIn(d.children,0,100))) return 'Choose 1–20 rooms and 0–100 children.';
  if (type==='tour' && !integerIn(d.days,1,90)) return 'Choose a duration of 1–90 days.';
  return null;
}
