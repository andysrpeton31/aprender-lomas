import {useMemo} from "react";
import type {Location} from "../data/types";
import {normalizeSearch} from "../data/search";
import InstitutionMap from "./InstitutionMap";
const canonical=(address:string)=>normalizeSearch(address.replace(/n\s*[º°]/gi,""));
export function AddressCard({address,locations}:{address:string;locations:Location[]}){
 // Only plot a published coordinate for the same address; never approximate a missing location.
 const match=locations.find(l=>l.address&&(canonical(l.address)===canonical(address)||!!l.locality&&canonical(l.address+" · "+l.locality)===canonical(address)));
 const mapLocations=useMemo(()=>match?[match]:[],[match]);
 const href=match?`https://www.openstreetmap.org/?mlat=${match.lat}&mlon=${match.lng}#map=16/${match.lat}/${match.lng}`:
  "https://www.openstreetmap.org/search?query="+encodeURIComponent(address+", Buenos Aires, Argentina");
 return <section className={"address-card"+(match?" has-map":"")} aria-label="Dirección de la institución">
  <div className="address-copy"><span className="address-label">Dirección</span><p className="address-value">{address}</p><a className="address-map-link" href={href} target="_blank" rel="noreferrer">Ver en el mapa</a></div>
  {match&&<div className="address-map-card"><div className="address-map-preview"><InstitutionMap locations={mapLocations} preview/><a className="address-map-hit" href={href} target="_blank" rel="noreferrer" aria-label="Abrir ubicación en OpenStreetMap"/></div></div>}
 </section>;
}
