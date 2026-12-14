import { destinationById, destinationPhotos } from './catalogue.ts';
import { businessWhatsApp } from './business.ts';

const places = {
  manali: {
    photos: [[32464426,'Morning light over Manali'],[38884319,'Manali town between Himalayan ridges']],
    pickup:'Manali Volvo parking', season:'Summer holidays and Christmas week can raise room rates. Snow or traffic controls can shorten the Solang drive.',
    arrival:'Meet your driver at the Volvo parking area. Check in and walk to the Mall for tea.',
    days:[
      'Solang Valley • Drive up after breakfast for valley views and a meadow walk. Return before evening traffic.',
      'Old Manali • Visit the cedar grove at Hadimba Temple and walk past the cafés of Old Manali.',
      'Vashisht • Cross the Beas to see the temple village. Spend the afternoon browsing local woollens.'
    ]
  },
  shimla: {
    photos:[[12068509,'Shimla hillside homes'],[5238342,'Christ Church on the Ridge in Shimla']],
    pickup:'Shimla railway station', season:'Expect higher fares in May, June and late December. Ice can limit hill access. Central Shimla has steep pedestrian streets.',
    arrival:'Transfer from the railway station to the nearest vehicle point for your hotel. Walk the Ridge past Christ Church.',
    days:[
      'Heritage walk • Drive to the Viceregal Lodge grounds, then explore the wooded paths around the former summer capital.',
      'Jakhu Hill • Take a morning cab to the permitted drop point and walk up to Jakhu Temple. Browse Lakkar Bazaar afterwards.'
    ]
  },
  dalhousie: {
    photos:[[30104593,'Khajjiar meadow framed by cedars'],[15499160,'A hillside settlement at sunset in the Himalayas']],
    pickup:'Dalhousie bus stand', season:'Summer weekends cost more. Snow, fog or landslides may close the Khajjiar road. Agree an alternative local outing with the team.',
    arrival:'Meet at the bus stand, settle into your hotel and stroll from Gandhi Chowk towards St John’s Church.',
    days:[
      'Khajjiar meadow • Follow the forest road to the meadow. Allow time for a lakeside walk and a picnic break before returning.',
      'Panchpula • Take a short drive to the stream and memorial. Walk at your own pace and return for a free evening.',
      'Kalatop • Drive to the forest access point for a daylight cedar trail walk, subject to forest permissions.'
    ]
  },
  srinagar: {
    photos:[[28316197,'Boats on Dal Lake in Srinagar'],[31612525,'Srinagar rooftops and Jamia Masjid']],
    pickup:'Srinagar airport', season:'Spring bloom and summer school breaks can raise rates. Garden hours, lake trips and old-city access depend on local advisories.',
    arrival:'Meet at the airport, check in and take a slow evening walk along Dal Lake’s Boulevard Road.',
    days:[
      'Mughal gardens • Visit the terraces of Nishat Bagh and the water channels at Shalimar Bagh. Stop for lake views on the return.',
      'Old city • Explore the lanes around Jamia Masjid and visit a papier-mâché workshop if open. Respect prayer times.',
      'Pari Mahal • Drive to the hillside terraces for a panorama of the lake, then pause at Chashme Shahi.',
      'Lake morning • Walk the quieter Nigeen waterfront, then browse shawls and spices in Lal Chowk after lunch.'
    ]
  }
} as const;

type Place = keyof typeof places;
// Confirmed for package card display at all widths. These percentages do not set selling prices.
type CardDiscount=18|20|25|30;
const cardDiscounts:Partial<Record<string,CardDiscount>>={
  'ridge-weekend':18,
  'mountain-escape':20,
  'meadow-break':25,
  'dal-lake-days':30,
  'heritage-hills':18,
  'cedars-and-valleys':20,
  'pine-trails':18,
  'gardens-and-lakes':20,
  'lake-retreat':25
};
function trip(place:Place, slug:string, title:string, nights:number, price:number, hotel:string, label:string, highlights:string, dinner=false, upgraded=false) {
  const info=places[place];
  const destination=destinationById(place)!.name;
  const itinerary=[info.arrival,...info.days.slice(0,nights-1),
    'Departure • Have breakfast, check out and transfer back to '+info.pickup+'.'];
  return {place,slug,title,nights,price,cardDiscount:cardDiscounts[slug],
    proposedDiscount:cardDiscounts[slug],hotel,label,highlights,destination,itinerary,upgraded,
    pickup:info.pickup,season:info.season,photos:nights>3?[...info.photos].reverse():info.photos,
    meals:dinner?'Breakfast & dinner':'Breakfast',
    duration:(nights+1)+' days / '+nights+' nights',
    amount:'₹'+price.toLocaleString('en-IN'),
    whatsapp:businessWhatsApp+'?text='+encodeURIComponent('Hello HolidaysYatri, please confirm rates and availability for '+destination+' – '+title+' ('+nights+' nights). My dates and group size: ')};
}

export const packages=[
  trip('shimla','ridge-weekend','Ridge Weekend',2,7999,'Budget','Weekend break','The Ridge · Viceregal Lodge'),
  trip('manali','mountain-escape','Mountain Escape',3,9499,'Budget','Budget friendly','Solang Valley · Old Manali'),
  trip('dalhousie','meadow-break','Meadow Break',2,8999,'Budget','Weekend break','Gandhi Chowk · Khajjiar'),
  trip('srinagar','dal-lake-days','Dal Lake Days',3,12499,'Standard','City break','Dal Lake · Nishat Bagh · Old city'),
  trip('shimla','heritage-hills','Heritage Hills',3,11499,'Standard','Half board','Jakhu Hill · The Ridge · Lakkar Bazaar',true),
  trip('manali','cedars-and-valleys','Cedars & Valleys',4,14999,'Standard','Half board','Solang Valley · Hadimba · Vashisht',true),
  trip('dalhousie','pine-trails','Pine Trails',4,16499,'Standard','Forest walks','Khajjiar · Panchpula · Kalatop',true),
  trip('srinagar','gardens-and-lakes','Gardens & Lakes',5,18999,'Standard','Slow travel','Shalimar Bagh · Pari Mahal · Nigeen',true),
  trip('srinagar','lake-retreat','Lake Retreat',5,22999,'Deluxe','Room upgrade','Dal Lake shikara · Pari Mahal · Old city',true,true)
];
export type Holiday=typeof packages[number];

type BadgeProposal={percent:CardDiscount;status:'draft'|'approved'};

// Only approved percentages enter the public card data.
export function badgeFields(discount:BadgeProposal){
  return {
    cardDiscount:discount.status==='approved'?discount.percent:undefined,
    draftDiscount:process.env.NODE_ENV==='development' && discount.status==='draft'?discount.percent:undefined
  };
}

// Planning estimates only. Keep separate from supplier-backed rates and discount calculations.
function customTrip(place:keyof typeof destinationPhotos,slug:string,title:string,highlights:string,
  {nights,proposedPrice,discount}:{nights:number;proposedPrice:number;discount:BadgeProposal}){
  const destination=destinationById(place)!.name;
  const duration=(nights+1)+' days / '+nights+(nights===1?' night':' nights');
  return {
    place,slug,destination,title,highlights,nights,duration,proposedPrice,
    ...badgeFields(discount),
    photos:[[place,destinationPhotos[place]]] as const,
    whatsapp:businessWhatsApp+'?text='+encodeURIComponent(
      'Hello HolidaysYatri, please share a quote for '+title+' in '+destination+' ('+duration+'). My dates and group size are ')
  };
}

export const customPackages=[
  customTrip('kasol','parvati-valley-escape','Parvati Valley Escape',
    'Parvati River · Himachal Pradesh',
    {nights:2,proposedPrice:6999,discount:{percent:18,status:'approved'}}),
  customTrip('manikaran-sahib','spiritual-mountain-retreat','Spiritual Mountain Retreat',
    'Gurudwara Manikaran Sahib · Parvati Valley',
    {nights:1,proposedPrice:5499,discount:{percent:20,status:'approved'}})
];
export const allPackages=[...packages,...customPackages];
export const featuredPackages=[...packages.slice(0,4),...customPackages];
export type PackageListing=typeof allPackages[number];
