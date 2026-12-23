import {useEffect,useRef} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type {Location} from "../data/types";
import {fromSource} from "../routes";
export default function InstitutionMap({locations}:{locations:Location[]}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(!ref.current)return;
   const map=L.map(ref.current,{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false}).setView([-34.77,-58.43],12);
   L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(map);
   const group=L.featureGroup().addTo(map);
   for(const item of locations){
     const content=document.createElement("div");
     const title=document.createElement("strong"); title.textContent=item.name;content.append(title);
     const paragraph=document.createElement("p");paragraph.textContent=item.address||item.info;content.append(paragraph);
     if(item.url){const link=document.createElement("a");link.href=fromSource(item.url);link.textContent="Ver institución";content.append(link);}
     L.circleMarker([item.lat,item.lng],{radius:7,color:"#fff",weight:2,fillColor:"#236999",fillOpacity:1}).bindPopup(content).addTo(group);
   }
   if(group.getLayers().length)map.fitBounds(group.getBounds(),{padding:[24,24],maxZoom:14,animate:false});
   return ()=>{map.stop();map.remove();};
 },[locations]);
 return <div ref={ref} className="map" role="region" aria-label="Mapa de instituciones formativas"/>;
}
