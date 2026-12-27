import type {vehicles} from './vehicles';
import type {destinationPhotos} from './catalogue';
import type photos from './photos.json';
export type BookingType = 'cab' | 'hotel' | 'tour';
export type TripDetails = { pickup: string; drop: string; destination: string; date: string; checkout: string; time: string; passengers: string; rooms: string; tripType: string; returnDate: string; children: string; days: string; travelCategory: string; hotelRequired: string; cabRequired: string; vehiclePreference?: string; hotelPreference?: string; hotelId?:string; hotelName?:string; planId?:string; mealPlan?:string; nightlyPrice?:string; indicativeRate?:string; packageType?: string; requirements?: string; budget?: string };
export type Listing = { id: string; name: string; description: string; photo: keyof typeof vehicles | keyof typeof photos | keyof typeof destinationPhotos; tags: string[]; type: BookingType };
export type DemoEnquiry = { id: string; type: BookingType; created: string };
