import {useMemo} from "react";
import type {Location} from "../data/types";
import {normalizeSearch} from "../data/search";
import InstitutionMap from "./InstitutionMap";
import locationIcon from "../assets/search-location_on.svg";
const canonical=(address:string)=>normalizeSearch(address.replace(/n\s*[º°]/gi,""));
export function AddressCard({address,locations}:{address:string;locations:Location[]}){
 // Only plot a published coordinate for the same address; never approximate a missing location.
 const match=locations.find(l=>l.address&&canonical(l.address)===canonical(address));
 const mapLocations=useMemo(()=>match?[match]:[],[match]);
 const href=match?`https://www.openstreetmap.org/?mlat=${match.lat}&mlon=${match.lng}#map=16/${match.lat}/${match.lng}`:
  "https://www.openstreetmap.org/search?query="+encodeURIComponent(address+", Buenos Aires, Argentina");
 return <section className="address-card" aria-label="Dirección de la institución">
  <span className="address-label">Dirección</span><p className="address-value">{address}</p>
  <div className="address-map-card">
   {match&&<div className="address-map-preview"><InstitutionMap locations={mapLocations} preview/><a className="address-map-hit" href={href} target="_blank" rel="noreferrer" aria-label="Abrir ubicación en OpenStreetMap"/></div>}
   <a className="address-map-link" href={href} target="_blank" rel="noreferrer"><img src={locationIcon} alt=""/>Ver en el mapa</a>
  </div>
 </section>;
}
