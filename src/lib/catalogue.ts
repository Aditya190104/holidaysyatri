import type {Listing} from './types';
const cab=(id:string,name:string,description:string,photo:Listing['photo']):Listing=>({id,name,description,photo,tags:[],type:'cab'});
const stay=(id:string,name:string,description:string,photo:Listing['photo']):Listing=>({id,name,description,photo,tags:[],type:'hotel'});
const place=(id:string,name:string,state:string,description:string,attractions:string[],photo:Listing['photo']):Listing=>({id,name,description,photo,tags:[state,...attractions],type:'tour'});
const tour=(id:string,name:string,description:string,photo:Listing['photo'],tags:string[]):Listing=>({id,name,description,photo,tags:[...tags,'Duration & inclusions: on request'],type:'tour'});
export const fleet=[cab('sedan','Sedan','A comfortable choice for airport pickups, city rides and trips for two.','sedan'),cab('suv','SUV','More room for family journeys, longer drives and extra luggage.','suv'),cab('premium-cars','Premium Cars','Travel in comfort for business transfers, celebrations and special occasions.','premium')];
export const hotels=[stay('budget-hotels','Budget Hotels','Find a practical, comfortable stay within your travel budget.','budget'),stay('family-hotels','Family Hotels','Plan a relaxed stay with room for the whole family.','family-hotel'),stay('luxury-hotels','Luxury Hotels','Make your getaway special with an upscale stay preference.','luxury'),stay('mountain-stay','Mountain Resorts','Wake up to peaceful hills and fresh mountain air.','mountain')];
export const destinationPhotos={
  kasol:'Parvati River among forested hills in Kasol',
  'manikaran-sahib':'Bridge leading to Gurudwara Manikaran Sahib'
};
export const destinations=[
  place('manali','Manali','Himachal Pradesh','Explore snow-capped peaks, scenic valleys and mountain escapes.',['Solang Valley','Old Manali'],'manali'),
  place('shimla','Shimla','Himachal Pradesh','Discover colonial charm and peaceful Himalayan views.',['The Ridge','Mall Road'],'shimla'),
  place('dalhousie','Dalhousie & Khajjiar','Himachal Pradesh','Slow down among pine forests and sweeping green meadows.',['Khajjiar','Panchpula'],'dalhousie'),
  place('srinagar','Srinagar','Jammu & Kashmir','Discover tranquil lakes, houseboats and beautiful Kashmir scenery.',['Dal Lake','Mughal gardens'],'srinagar'),
  place('kasol','Kasol','Himachal Pradesh','Explore the forested banks of the Parvati River in Kasol.',['Parvati River','Parvati Valley'],'kasol'),
  place('manikaran-sahib','Manikaran Sahib','Himachal Pradesh','Plan a visit to Gurudwara Manikaran Sahib in the Parvati Valley.',['Gurudwara Manikaran Sahib','Parvati Valley'],'manikaran-sahib')
];
export const destinationById=(id?:string)=>destinations.find(d=>d.id===id);
export const tours=[tour('family-holidays','Family Holidays','Make space for relaxed sightseeing and shared memories.','family',['Family-friendly planning','Destination of your choice']),tour('honeymoon','Honeymoon Packages','Plan a private escape with experiences you both enjoy.','honeymoon',['Couples','Destination of your choice']),tour('adventure','Adventure Trips','Build a trip around nature, walks and outdoor interests.','adventure',['Outdoor interests','Destination of your choice']),tour('weekend','Weekend Getaways','Make a short break feel like a real escape.','weekend',['Short breaks','Destination of your choice'])];
