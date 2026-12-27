import type {Institution,InstitutionDetail,Location} from "./types.ts";
import {editorialName} from "./courseEditions.ts";

/** Keep the published institution name separate from its published site label.
 * Never infer a site from a course or from a missing address. */
export function institutionIdentity(institution:Institution,detail?:InstitutionDetail,locations:readonly Location[]=[]){
 const base=detail?.name?.trim()||institution.name;
 const suffix=institution.name.startsWith(base)?institution.name.slice(base.length).replace(/^[\s·–—-]+/,"").trim():"";
 const raw=suffix||locations.find(location=>location.url===institution.url)?.site||"";
 const site=/^principal$/i.test(raw)?"Sede principal":editorialName(raw)
  .replace(/^(Subsede|Anexo)\s*-\s*/i,"$1 ")
  .replace(/^Anexo N[°º]\s*(\d+)\s*-\s*"([^"]+)"$/i,(_match,number,label)=>"Anexo N.º "+number+" – "+label.replace(/\s*-\s*/g," – "));
 return {name:editorialName(base),site};
}
