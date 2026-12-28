import type {Course,CourseDetail,Location} from "./types.ts";
import {normalizeModality} from "./courseFacts.ts";
export const radiusOptions=[1,2,3,4,5,6,7,8,9,10] as const;
export type Radius=(typeof radiusOptions)[number];
export type GeoPoint={lat:number;lng:number};
export type NearArea=GeoPoint&{radiusKm:Radius};
export function validPoint(p:GeoPoint){return Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180}
export function distanceKm(a:GeoPoint,b:GeoPoint){
 const rad=Math.PI/180,lat=(b.lat-a.lat)*rad,lng=(b.lng-a.lng)*rad;
 const h=Math.sin(lat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(lng/2)**2;
 return 6371*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));
}
/** Compact localised label for the same straight-line distance used by the proximity filter. */
export function formatDistance(km:number){
 const metres=Math.round(km*100)*10;
 if(km>0&&km<.01)return "a menos de 10 m";
 if(metres<1000)return "a "+metres.toLocaleString("es-AR")+" m";
 return "a "+km.toLocaleString("es-AR",{maximumFractionDigits:1})+" km";
}
export function nearbyLocations(locations:Location[],area:NearArea){
 return validPoint(area)?locations.filter(l=>!!l.url&&validPoint(l)&&distanceKm(area,l)<=area.radiusKm).sort((a,b)=>distanceKm(area,a)-distanceKm(area,b)):[];
}
/** All known site distances, without imposing a radius or discarding distant institutions. */
export function allSiteDistances(locations:Location[],point:GeoPoint){
 const distances=new Map<string,number>();
 if(!validPoint(point))return distances;
 for(const l of locations){if(!l.url||!validPoint(l))continue;const d=distanceKm(point,l);distances.set(l.url,Math.min(distances.get(l.url)??Infinity,d))}
 return distances;
}
export function siteDistances(locations:Location[],area:NearArea){
 const distances=new Map<string,number>();
 for(const l of nearbyLocations(locations,area)){const d=distanceKm(area,l);distances.set(l.url!,Math.min(distances.get(l.url!)??Infinity,d))}
 return distances;
}
export function courseDistances(courses:Course[],details:Record<string,CourseDetail>,sites:ReadonlyMap<string,number>){
 const distances=new Map<string,number>();
 for(const c of courses){const detail=details[c.url];if(!detail?.institutionUrl||normalizeModality(detail.modality)==="Virtual")continue;
 const distance=sites.get(detail.institutionUrl);if(distance!==undefined)distances.set(c.url,distance)}
 return distances;
}
