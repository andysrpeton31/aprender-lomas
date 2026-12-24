import {createContext,useContext,useMemo,useRef,useState,type ReactNode} from "react";
import {data,details} from "../data/content";
import {nearbyLocations,siteDistances,courseDistances,radiusOptions,validPoint,type GeoPoint,type NearArea,type Radius} from "../data/nearby";
import type {SearchEntry} from "../data/search";
import {normalizeSearch} from "../data/search";
import {FilterDropdown,FilterIcon} from "./FilterControls";
import {Icon} from "./UI";
function useNearState(){
 const [position,setPosition]=useState<GeoPoint|null>(null),[radius,setRadius]=useState<Radius>(5),[pending,setPending]=useState(false),[error,setError]=useState("");
 const request=useRef(0);
 const disable=()=>{request.current++;setPosition(null);setPending(false);setError("")};
 const enable=()=>{
  const id=++request.current;setError("");setPending(true);
  const fail=(message:string)=>{if(id!==request.current)return;setPending(false);setPosition(null);setError(message)};
  if(!navigator.geolocation){fail("Tu navegador no permite acceder a la ubicación. Podés seguir buscando sin este filtro.");return}
  try{navigator.geolocation.getCurrentPosition(result=>{
   if(id!==request.current)return;
   const point={lat:result.coords.latitude,lng:result.coords.longitude};if(!validPoint(point)){fail("No pudimos determinar tu ubicación. Probá nuevamente.");return}
   // Any previously saved map viewport must not accidentally record a private location.
   const state={...history.state};delete state.map;history.replaceState(state,"",location.href);
   try{const previous=JSON.parse(sessionStorage.getItem("aprender:results")||"null");if(previous?.map){delete previous.map;sessionStorage.setItem("aprender:results",JSON.stringify(previous))}}catch{}
   setPosition(point);setPending(false);
  },err=>fail(err.code===1?"No tenemos permiso para acceder a tu ubicación. Habilitalo en el navegador si querés usar Cerca mío.":"No pudimos obtener tu ubicación. Podés reintentar o seguir buscando."),{enableHighAccuracy:false,timeout:12000,maximumAge:60000})}
  catch{fail("No pudimos acceder a tu ubicación. Podés seguir buscando sin este filtro.")}
 };
 const area=useMemo<NearArea|null>(()=>position?{...position,radiusKm:radius}:null,[position,radius]);
 const locations=useMemo(()=>area?nearbyLocations(data.locations,area):data.locations,[area]);
 const sites=useMemo(()=>area?siteDistances(locations,area):new Map<string,number>(),[area,locations]);
 const courses=useMemo(()=>courseDistances(data.courses,details.courses,sites),[sites]);
 const allowed=useMemo(()=>{
  const keys=new Set<string>();
  if(area){
   for(const c of data.courses)if(courses.has(c.url)){keys.add("course:"+c.id);keys.add("category:"+normalizeSearch(c.category))}
   for(const l of locations){keys.add("institution:"+l.url);if(l.locality)keys.add("locality:"+normalizeSearch(l.locality))}
  }
  return keys
 },[area,courses,locations]);
 const entries=(all:SearchEntry[])=>area?all.filter(e=>allowed.has(e.kind==="category"||e.kind==="locality"?e.kind+":"+normalizeSearch(e.title):e.id)):all;
 return {area,locations,siteDistances:sites,courseDistances:courses,pending,error,radius,setRadius,disable,enable,entries};
}
const NearContext=createContext<ReturnType<typeof useNearState>|null>(null);
export function NearProvider({children}:{children:ReactNode}){const value=useNearState();return <NearContext.Provider value={value}>{children}</NearContext.Provider>}
export function useNear(){const value=useContext(NearContext);if(!value)throw new Error("NearProvider requerido");return value}
export function NearControls({showChip=true}:{showChip?:boolean}){
 const near=useNear(),checked=!!near.area||near.pending;
 return <div className="near-controls"><div className="near-control-row">
 <button type="button" role="switch" aria-checked={checked} aria-label="Cerca mío" className="near-toggle" onClick={checked?near.disable:near.enable}><Icon name="location_on"/><span>Cerca mío</span><span className="near-switch-track" aria-hidden="true"><span/></span></button>
 {near.area&&<div className="near-radius"><FilterDropdown label="Distancia" values={[near.radius+" km"]} options={radiusOptions.map(r=>r+" km")} placeholder="5 km" allowEmpty={false} onChange={v=>{const r=Number.parseInt(v[0]||"5");near.setRadius(radiusOptions.find(x=>x===r)??5)}}/></div>}
 </div>
 {near.pending&&<p className="near-status" role="status">Buscando tu ubicación…</p>}
 {near.error&&<p className="near-status near-error" role="status">{near.error}</p>}
 {showChip&&near.area&&<button className="active-filter-chip near-chip" aria-label="Quitar filtro Cerca mío" type="button" onClick={near.disable}><span>Cerca mío · {near.radius} km</span><FilterIcon name="close"/></button>}
 </div>
}
