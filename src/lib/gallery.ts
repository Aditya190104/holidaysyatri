import {fleet} from './catalogue.ts';
import {tempoPhotos,vehicles} from './vehicles.ts';
import {examples,examplePath} from './hotel-examples.ts';

export type GalleryPhoto={src:string;alt:string};
export type Album={slug:string;title:string;description:string;photos:GalleryPhoto[]};
export type Collection={slug:string;title:string;description:string;albums:Album[]};

// Original fleet images and licences from the site's earlier fleet catalogue.
export const originals=[
  {src:'/fleet/dzire.webp',alt:'Silver Maruti Suzuki Dzire viewed from the front and side',
    author:'Biswarup Ganguly',source:'https://commons.wikimedia.org/wiki/File:Maruti_Suzuki_Dzire_VXi_VVT.JPG'},
  {src:'/fleet/sonet.webp',alt:'Dark Kia Sonet on grass, viewed from the front and side',
    author:'Hindi DriveSpark',source:'https://commons.wikimedia.org/wiki/File:Kia_Sonet_front_view_(India)_01.png'},
  {src:'/fleet/innova-crysta.webp',alt:'Silver Toyota Innova Crysta under a cloudy sky',
    author:'Abhishekptlbbk',source:'https://commons.wikimedia.org/wiki/File:Toyota_Innova_Crysta.jpg'}
];
const fleetPhotos:Record<string,GalleryPhoto[]>={
  'tempo-traveller':tempoPhotos,
  sedan:[vehicles.sedan,originals[0]],
  suv:[originals[1]],
  'premium-cars':[vehicles.premium,vehicles.suv,originals[2]]
};
const hotels=[
  ['budget','Budget Hotels','Wood-panelled bedrooms and balconies overlooking the hills.'],
  ['comfort','Comfort Hotels','Explore the rooms, dining area and snow-covered courtyard.'],
  ['luxury','Luxury Hotels','Light-filled bedrooms, garden seating and a rooftop terrace.']
];
export const collections:Collection[]=[
  {slug:'cars',title:'Cars',description:'Explore our sedans, hatchbacks, SUVs, family cars and Tempo Traveller photos.',albums:
    fleet.map(car=>({slug:car.id,title:car.name,description:car.tags.join(' · ')||car.description,photos:fleetPhotos[car.id]}))},
  {slug:'hotels',title:'Hotels',description:'Compare rooms and surroundings across three hotel categories.',albums:
    hotels.map(([slug,name,description],tier)=>({
      slug,title:name+' – '+(tier+2)+' Star',description,
      photos:examples[tier].map((alt,i)=>({alt,src:examplePath(tier,i)}))
    }))}
];

export const galleryPaths=collections.flatMap(c=>[[c.slug],...c.albums.map(a=>[c.slug,a.slug])]);
