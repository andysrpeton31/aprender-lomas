import {useEffect,useRef} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type {Location} from "../data/types";
import {fromSource} from "../routes";
export default function InstitutionMap({locations,preview=false}:{locations:Location[];preview?:boolean}){
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(!ref.current)return;
   const map=L.map(ref.current,{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,dragging:!preview,zoomControl:!preview,doubleClickZoom:!preview,touchZoom:!preview,keyboard:!preview,boxZoom:!preview}).setView([-34.77,-58.43],12);
   L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(map);
   const group=L.featureGroup().addTo(map);
   for(const item of locations){
     const content=document.createElement("div");
     const title=document.createElement("strong"); title.textContent=item.name;content.append(title);
     const paragraph=document.createElement("p");paragraph.textContent=item.address||item.info;content.append(paragraph);
     if(item.url){const link=document.createElement("a");link.href=fromSource(item.url);link.textContent="Ver institución";content.append(link);}
     const marker=L.circleMarker([item.lat,item.lng],{radius:preview?9:7,color:"#fff",weight:2,fillColor:"#236999",fillOpacity:1,interactive:!preview}).addTo(group);
     if(!preview)marker.bindPopup(content);
   }
   if(group.getLayers().length)map.fitBounds(group.getBounds(),{padding:[24,24],maxZoom:preview?16:14,animate:false});
   return ()=>{map.stop();map.remove();};
 },[locations,preview]);
 return <div ref={ref} className="map" role="region" aria-label={preview?"Ubicación de la institución":"Mapa de instituciones formativas"}/>;
}
