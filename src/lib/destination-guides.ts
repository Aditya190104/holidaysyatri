import type {PackageListing} from './packages.ts';

export const guides = {
  manali: {
    heading:'Manali Tour Packages',
    description:'Compare 4 and 5 day Manali trips with Solang Valley, Hadimba Temple and Old Manali. Check hotel options, meals and pickup at Manali Volvo parking.',
    intro:'Both routes give you time in Solang Valley and the lanes of Old Manali. If you’d like a separate outing across the Beas to Vashisht, choose the four-night Cedars & Valleys trip. For a shorter stay, Mountain Escape fits the main sights into three nights.',
    questions:[
      ['Where will I meet my driver in Manali?', 'Both trips start and finish at Manali Volvo parking. Arrange your journey to Manali separately and share your bus arrival time when you enquire.'],
      ['Does the Solang Valley day guarantee snow?', 'No. Snow and traffic restrictions can shorten the drive. Ask about the route for your dates before paying for optional activities.']
    ]
  },
  shimla: {
    heading:'Shimla Tour Packages',
    description:'Plan a 2 or 3 night Shimla stay from the railway station. Compare walks on the Ridge, Viceregal Lodge and Jakhu Temple, with hotel and cab details.',
    intro:'Arriving by train? Both trips start at Shimla railway station. Ridge Weekend leaves time for Christ Church and the grounds of Viceregal Lodge. Heritage Hills adds another night for travellers who want to visit Jakhu Temple and browse Lakkar Bazaar.',
    questions:[
      ['Can the cab drop me at the hotel entrance?', 'Parts of central Shimla are pedestrian only. Your driver will get as close as vehicles can go. Tell us before booking if stairs or an uphill walk would be difficult.'],
      ['Which Shimla trip includes dinner?', 'The original Heritage Hills plan includes breakfast and dinner. Ridge Weekend includes breakfast. Check the revised meal list if you customise your stay.']
    ]
  },
  dalhousie: {
    heading:'Dalhousie Tour Packages with Khajjiar',
    description:'Compare 3 and 5 day Dalhousie trips from the bus stand. Plan time at Khajjiar meadow, Panchpula and Kalatop with hotel, cab and meal options.',
    intro:'For an unhurried day by the lake in Khajjiar, the two-night Meadow Break pairs the meadow with a walk around Gandhi Chowk. Choose Pine Trails if you’d also like time beside the stream at Panchpula and a walk among the cedars at Kalatop.',
    questions:[
      ['What if the road to Khajjiar closes?', 'Snow, fog or landslides can interrupt the drive. Discuss an alternative local outing with the team if the road is closed.'],
      ['Is Kalatop part of both itineraries?', 'Only Pine Trails sets aside time for Kalatop. Forest access is subject to local conditions. Ask about permits and entry fees separately.']
    ]
  },
  srinagar: {
    heading:'Srinagar Tour Packages',
    description:'Explore 3 and 5 night Srinagar packages with airport pickup. Compare Dal Lake, Mughal gardens, old city walks and the Lake Retreat shikara trip.',
    intro:'Dal Lake Days spends three nights in Srinagar, with time for the Mughal gardens and the old city. Both longer routes allow five nights. Gardens & Lakes includes Nigeen Lake, while Lake Retreat pairs a deluxe stay with a private shikara ride.',
    questions:[
      ['Which package includes a Dal Lake shikara ride?', 'Lake Retreat includes a one-hour private ride, weather permitting. For the other routes, ask for a separate price before adding a boat trip.'],
      ['Are flights included with airport pickup?', 'No. The cab meets you at Srinagar airport and returns you there. Arrange your own flights and share the timings so the team can check your first and last day.']
    ]
  },
  kasol: {
    heading:'Kasol Tour Package',
    description:'Plan a 3 day, 2 night Kasol trip in the Parvati Valley. See stay photos, explore hotel and meal options and request a quote for local transport.',
    intro:'With two nights in Kasol, you can keep the middle day free for the forested banks of the Parvati River. Tell us when you arrive and how much walking you’d like to do. We’ll check local access and help you decide where a cab would be useful.',
    questions:[
      ['Is my pickup in Kasol already arranged?', 'Pickup and drop-off are open. Include your starting point, arrival time and onward connection so the team can quote the journeys you need.'],
      ['Can I request the property in the Kasol photos?', 'Yes. Mention the gallery when you enquire. Ask us to verify the property, room type, meal plan and price for both nights before you book.']
    ]
  },
  'manikaran-sahib': {
    heading:'Manikaran Sahib Trip',
    description:'Plan an overnight visit to Gurudwara Manikaran Sahib in the Parvati Valley. Request a quote for your route, stay, meals and return journey.',
    intro:'Start with the time you’d like to spend at Gurudwara Manikaran Sahib. For this overnight visit, your arrival and return times help the team check access, suggest where to stay and leave room for prayer without rushing your onward journey.',
    questions:[
      ['Can I choose when to visit the gurdwara?', 'Share your preferred time and starting point. The team will check the journey and access before agreeing the schedule with you.'],
      ['Does the overnight estimate include a return cab?', 'Transport is still to be confirmed. Give us your drop-off point and departure time and ask for a written breakdown covering the cab, one night’s stay and meals.']
    ]
  }
} satisfies Record<PackageListing['place'],{heading:string;description:string;intro:string;questions:[string,string][]}>;

export function isDestination(slug:string):slug is keyof typeof guides {
  return Object.hasOwn(guides,slug);
}
