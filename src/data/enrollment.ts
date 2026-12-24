import type {CourseDetail,SourceLink} from "./types.ts";
// Source-labelled links to a landing page do not prove that enrollment is open.
export function enrollmentOptions(detail?:CourseDetail,historical=false){
 const direct:SourceLink[]=[],information:SourceLink[]=[];
 if(!historical)for(const link of detail?.enrollmentLinks||[]){
  try{
   const url=new URL(link.url);if(url.protocol!=="https:"&&url.protocol!=="http:")continue;
   if(/\/iframe\/InscripcionDeportes\.aspx$/i.test(url.pathname))direct.push(link);
   else information.push(link);
  }catch{}
 }
 return {historical,direct,information};
}
