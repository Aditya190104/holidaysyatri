import type {Listing} from './types';
const cab=(id:string,name:string,description:string,photo:Listing['photo'],models:string[]):Listing=>({id,name,description,photo,tags:models,type:'cab'});
const stay=(id:string,name:string,description:string,photo:Listing['photo']):Listing=>({id,name,description,photo,tags:[],type:'hotel'});
const place=(id:string,name:string,state:string,description:string,attractions:string[],photo:Listing['photo']):Listing=>({id,name,description,photo,tags:[state,...attractions],type:'tour'});
const tour=(id:string,name:string,description:string,photo:Listing['photo'],tags:string[]):Listing=>({id,name,description,photo,tags:[...tags,'Duration & inclusions: on request'],type:'tour'});
export const fleet=[
  cab('sedan','Sedan & Hatchback','Economical cars for city rides, airport transfers and everyday journeys.','sedan',
    ['Hyundai Aura','Maruti Suzuki Dzire','Maruti Suzuki Swift']),
  cab('suv','SUV','A compact SUV for city trips and longer drives when you’d like a little extra room.','suv',
    ['Kia Sonet']),
  cab('premium-cars','Premium & Family Cars','Roomy cars for family holidays, group outings and long journeys together.','premium',
    ['Maruti Suzuki Ertiga','Toyota Innova Crysta','Toyota Innova Hycross','Kia Carens']),
  cab('tempo-traveller','Tempo Traveller','Planning a group journey? Share your route, dates and group size for a quote.','tempo',[])
];
export const hotels=[stay('budget-hotels','Budget Hotels','Find a practical, comfortable stay within your travel budget.','budget'),stay('family-hotels','Family Hotels','Plan a relaxed stay with room for the whole family.','family-hotel'),stay('luxury-hotels','Luxury Hotels','Make your getaway special with an upscale stay preference.','luxury'),stay('mountain-stay','Mountain Resorts','Wake up to peaceful hills and fresh mountain air.','mountain')];
export const destinationPhotos={
  kasol:'Parvati River among forested hills in Kasol',
  'manikaran-sahib':'Bridge leading to Gurudwara Manikaran Sahib'
};
export const destinations=[
  place('manali','Manali','Himachal Pradesh','Explore Solang Valley, wander through Old Manali and preview a hillside stay.',['Solang Valley','Old Manali'],'manali'),
  place('shimla','Shimla','Himachal Pradesh','Discover colonial charm and peaceful Himalayan views.',['The Ridge','Mall Road'],'shimla'),
  place('dalhousie','Dalhousie & Khajjiar','Himachal Pradesh','Slow down among pine forests and sweeping green meadows.',['Khajjiar','Panchpula'],'dalhousie'),
  place('srinagar','Srinagar','Jammu & Kashmir','Discover tranquil lakes, houseboats and beautiful Kashmir scenery.',['Dal Lake','Mughal gardens'],'srinagar'),
  place('kasol','Kasol','Himachal Pradesh','Explore the banks of the Parvati River and preview a stay in Kasol.',['Parvati River','Parvati Valley'],'kasol'),
  place('manikaran-sahib','Manikaran Sahib','Himachal Pradesh','Plan a visit to Gurudwara Manikaran Sahib in the Parvati Valley.',['Gurudwara Manikaran Sahib','Parvati Valley'],'manikaran-sahib')
];
export const destinationById=(id?:string)=>destinations.find(d=>d.id===id);
export const tours=[tour('family-holidays','Family Holidays','Tell us who’s travelling, how far everyone likes to walk and when you’d like breaks between outings.','family',['Family-friendly planning','Destination of your choice']),tour('honeymoon','Honeymoon Packages','Choose a destination together and tell us which outings you’d enjoy and which days you’d like to keep free.','honeymoon',['Couples','Destination of your choice']),tour('adventure','Adventure Trips','Share your preferred terrain, walking experience and dates so we can check which outings are available.','adventure',['Outdoor interests','Destination of your choice']),tour('weekend','Weekend Getaways','Start with your departure time and when you need to be back. We’ll help you choose a trip that leaves time to explore.','weekend',['Short breaks','Destination of your choice'])];
