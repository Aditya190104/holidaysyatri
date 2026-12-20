import {allPackages,type PackageListing} from './packages.ts';
import {tiers,meals,mealRates,type Costs,type Option} from './package-options.ts';

// Planning estimates in INR per guest. Columns: nightly min/max, breakfast, lunch, dinner.
// Each row follows the Budget, Comfort, Luxury order. No supplier commitments.
type Row=[number,number,number,number,number];
export const estimates:Record<PackageListing['place'],[Row,Row,Row]>={
  manali:[[1000,1500,50,100,150],[1500,2000,100,150,150],[2500,3000,100,200,200]],
  shimla:[[1100,1600,60,110,150],[1650,2200,100,160,170],[2700,3300,110,210,220]],
  dalhousie:[[1050,1550,60,110,150],[1600,2100,100,150,160],[2600,3150,110,200,210]],
  srinagar:[[1200,1800,70,120,170],[1800,2400,120,180,190],[3000,3600,130,230,240]],
  kasol:[[950,1400,50,100,140],[1450,1900,90,140,150],[2350,2850,100,190,200]],
  'manikaran-sahib':[[900,1350,50,90,130],[1350,1800,80,130,140],[2250,2700,100,180,190]]
};

export function indicativeOptions(t:PackageListing):Option[]{
  return estimates[t.place].map(([nightly,maximum,breakfast,lunch,dinner],i)=>{
    const nights=t.nights;
    const costs:Costs={unit:'person',nights,nightly,maximum,breakfast,lunch,dinner,
      breakfasts:nights,lunches:nights,dinners:nights};
    return {tier:tiers[i],costs,active:[...meals],rates:mealRates(costs,meals),
      name:'',description:'',facilities:'',photos:[],hotel:null,extra:0,enabled:true,version:'estimate-v1'};
  });
}

export const initialOptions=allPackages.flatMap(trip=>indicativeOptions(trip).map(option=>({slug:trip.slug,option})));
