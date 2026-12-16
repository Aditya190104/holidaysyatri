export const stays = {
  manali: {
    name:'Manali',
    title:'Your Mountain Escape',
    description:'After a day exploring Manali, take a seat in the garden and watch the evening light fade over the hills. Inside, warm wood finishes and a pair of chairs by the window make a cosy spot to unwind.',
    photos:[
      {file:'garden',title:'Garden at dusk',alt:'Two wooden chairs beside a lighted railing overlooking trees and the Manali hills at dusk'},
      {file:'bedroom',title:'Bedroom',alt:'Double bed with a wooden frame and two chairs beside a curtained window'},
      {file:'exterior',title:'Hotel exterior',alt:'White hotel building with balconies, a covered entrance and a lawn in front'},
      {file:'fire-pit',title:'Outdoor seating',alt:'Chairs around a stone fire pit beside a softly lit garden wall'}
    ],
    highlights:['Garden seating','Hill views from the garden','Wooden bedroom furniture','Window-side seating'],
    enquiry:'Tell us your travel dates and accommodation preferences. Our team will help you explore suitable stay options for your Manali getaway.'
  },
  kasol: {
    name:'Kasol',
    title:'A Comfortable Mountain Getaway',
    description:'Enjoy a relaxing stay in Kasol with comfortable rooms, warm interiors and beautiful mountain surroundings. Explore the property, take in the scenic views and unwind after a day discovering the Parvati Valley.',
    photos:[
      {file:'exterior',title:'Hotel exterior',alt:'Kasol hotel at dusk with lit balconies and a mountain backdrop'},
      {file:'window-bedroom',title:'Bedroom by the window',alt:'Bedroom with two chairs beside a large window overlooking trees and mountains'},
      {file:'wood-bedroom',title:'Wood-panelled bedroom',alt:'Double bed surrounded by warm wooden panelling and a timber ceiling'},
      {file:'rooftop',title:'Rooftop seating',alt:'Outdoor tables and chairs on the rooftop beneath the mountains at twilight'}
    ],
    highlights:['Comfortable bedrooms','Scenic mountain surroundings','Rooftop seating','Space to unwind in Kasol'],
    enquiry:'Get in touch with our team to enquire about available accommodation and a customised Kasol trip.'
  },
  shimla: {
    name:'Shimla',
    title:'Comfort Meets Mountain Charm',
    description:'After a day exploring Shimla, settle into the window-side seating area or step out onto the terrace for a look across the wooded hills. Inside, a sloping timber ceiling gives the bedroom a warm, cosy feel.',
    photos:[
      {file:'bedroom',title:'Bedroom in Shimla',alt:'Double bed with red cushions under a sloping wooden ceiling and warm recessed lights'},
      {file:'sitting-area',title:'Sitting area',alt:'Corner sofa and glass-topped coffee table beside tall curtained windows'},
      {file:'bedroom-window',title:'Bedroom windows',alt:'Another angle of the bedroom showing the wide windows and wall-mounted television'},
      {file:'terrace',title:'View from the terrace',alt:'Tiled terrace overlooking wooded hills and hillside homes in Shimla'}
    ],
    highlights:['Wooden bedroom ceiling','Large windows','Sofa seating area','Hill views from the terrace'],
    enquiry:'Looking for a comfortable stay in Shimla? Contact our team to enquire about accommodation options and plan your trip.'
  }
} as const;

export type StayId = keyof typeof stays;

export function hasStayGallery(slug:string):slug is StayId {
  return Object.hasOwn(stays,slug);
}
