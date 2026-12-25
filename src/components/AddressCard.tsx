import {useMemo} from "react";
import type {Location} from "../data/types";
import {normalizeSearch} from "../data/search";
import InstitutionMap from "./InstitutionMap";
import {Icon} from "./UI";
const canonical=(address:string)=>normalizeSearch(address.replace(/n\s*[º°]/gi,""));
// Only plot a published coordinate for the same address; never approximate a missing location.
export function addressLocation(address:string|undefined,locations:Location[]){
 return address?locations.find(l=>l.address&&(canonical(l.address)===canonical(address)||!!l.locality&&canonical(l.address+" · "+l.locality)===canonical(address))):undefined;
}
function addressHref(address:string,match?:Location){
 return match?`https://www.openstreetmap.org/?mlat=${match.lat}&mlon=${match.lng}#map=16/${match.lat}/${match.lng}`:
  "https://www.openstreetmap.org/search?query="+encodeURIComponent(address+", Buenos Aires, Argentina");
}
export function InstitutionAddress({address,location,site}:{address:string;location?:Location;site?:string}){
 return <section className="institution-address" aria-label="Dirección de la institución"><Icon name="location_on"/><div><h3 className="address-label">Dirección</h3><p className="address-value">{address}</p>{site&&<p className="institution-address-site">{site}</p>}<a className="address-map-link" href={addressHref(address,location)} target="_blank" rel="noreferrer">Ver en el mapa</a></div></section>;
}
export function AddressCard({address,locations,site}:{address:string;locations:Location[];site?:string}){
 const match=addressLocation(address,locations);
 const mapLocations=useMemo(()=>match?[match]:[],[match]);
 const href=addressHref(address,match);
 return <section className={"address-card"+(match?" has-map":"")} aria-label="Dirección de la institución">
  <div className="address-copy"><span className="address-label">Dirección</span><p className="address-value">{address}</p>{site&&<p className="institution-address-site">{site}</p>}<a className="address-map-link" href={href} target="_blank" rel="noreferrer">Ver en el mapa</a></div>
  {match&&<div className="address-map-card"><div className="address-map-preview"><InstitutionMap locations={mapLocations} preview/><a className="address-map-hit" href={href} target="_blank" rel="noreferrer" aria-label="Abrir ubicación en OpenStreetMap"/></div></div>}
 </section>;
}
