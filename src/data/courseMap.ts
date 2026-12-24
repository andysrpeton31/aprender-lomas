import type {Course,CourseDetail,Location} from "./types.ts";
import {normalizeModality} from "./courseFacts.ts";

// Map only explicitly linked, non-virtual courses with a published location.
export function groupCoursesByLocation(courses:Course[],details:Record<string,CourseDetail>,locations:Location[]){
 const available=new Set(locations.map(l=>l.url).filter(Boolean));
 const byLocation=new Map<string,Course[]>();let virtual=0,unlocated=0,located=0;
 for(const course of courses){
  const detail=details[course.url];
  if(normalizeModality(detail?.modality)==="Virtual"){virtual++;continue}
  const url=detail?.institutionUrl;
  if(!url||!available.has(url)){unlocated++;continue}
  const group=byLocation.get(url)||[];group.push(course);byLocation.set(url,group);located++;
 }
 return {byLocation,locations:locations.filter(l=>!!l.url&&byLocation.has(l.url)),virtual,unlocated,located};
}
