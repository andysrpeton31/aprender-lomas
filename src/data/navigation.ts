// Keep search criteria in the history entry, and its scroll/map state local.
export const isCatalogue=(hash:string)=>/^#\/cursos(?:\?|$)/.test(hash);
export function replaceCatalogue(params:URLSearchParams){
 const hash="#/cursos"+(params.size?"?"+params:"");
 if(location.hash!==hash){
  const previous=new URLSearchParams(location.hash.split("?")[1]||"");
  previous.delete("vista");previous.delete("pagina");
  const next=new URLSearchParams(params);next.delete("vista");next.delete("pagina");
  const state={...history.state};if(previous.toString()!==next.toString())delete state.map;
  history.replaceState(state,"",hash);
 }
 return hash;
}
export function rememberResults(){
 if(!isCatalogue(location.hash))return;
 const entry={...history.state,scrollY:window.scrollY};
 history.replaceState(entry,"",location.href);
 try{sessionStorage.setItem("aprender:results",JSON.stringify({hash:location.hash,...entry}))}catch{}
}
export type SavedMap={hash:string;lat:number;lng:number;zoom:number};
export function mapForHash(hash:string,...candidates:(SavedMap|undefined|null)[]):SavedMap|undefined{
 return candidates.find((map):map is SavedMap=>!!map&&map.hash===hash&&Number.isFinite(map.lat)&&Number.isFinite(map.lng)&&Number.isFinite(map.zoom));
}
export function readResults():{hash:string;scrollY?:number;map?:SavedMap}|null{
 try{const result=JSON.parse(sessionStorage.getItem("aprender:results")||"null");return result&&isCatalogue(result.hash)?result:null}catch{return null}
}
export function returnToResults(){
 const result=readResults();if(!result)return;
 if(document.referrer===location.href)return;
 location.hash=result.hash;
}
