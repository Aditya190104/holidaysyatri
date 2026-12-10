export const routeIdeas=[{pickup:'Delhi',drop:'Manali'},{pickup:'Chandigarh',drop:'Shimla'},{pickup:'Amritsar',drop:'Dalhousie'},{pickup:'Delhi',drop:'Srinagar'}];
export function routeHref(pickup:string,drop:string){return '/cab-services?'+new URLSearchParams({pickup,drop});}
