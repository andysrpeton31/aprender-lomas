import type {Resource} from "./types.ts";
export function publishedResourceLinks(resource?:Resource){
 return (resource?.links||[]).filter(link=>{
  try{const host=new URL(link.url).hostname.replace(/^www\./,"");return !["htmlcodex.com","themewagon.com"].includes(host)&&/^https?:\/\//i.test(link.url)}catch{return false}
 });
}
export function availableLearningResources(resources:Record<string,Resource>){
 return (["biblioteca","tutoriales"] as const).filter(key=>publishedResourceLinks(resources[key]).length>0);
}
