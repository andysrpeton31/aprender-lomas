import {useEffect,useRef} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type {Location,Course} from "../data/types";
import {fromSource,courseRoute} from "../routes";
import closeIcon from "../assets/ui-close.svg";

type Props={locations:Location[];preview?:boolean;selectedUrl?:string;selectionVersion?:number;onSelect?:(url:string)=>void;coursesByLocation?:ReadonlyMap<string,readonly Course[]>};
export default function InstitutionMap({locations,preview=false,selectedUrl,selectionVersion,onSelect,coursesByLocation}:Props){
 const ref=useRef<HTMLDivElement>(null);
 const live=useRef<{map:L.Map;markers:Map<string,L.Marker>}|null>(null);
 const selectRef=useRef(onSelect);selectRef.current=onSelect;
 useEffect(()=>{
   if(!ref.current)return;
   const map=L.map(ref.current,{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,dragging:!preview,zoomControl:!preview,doubleClickZoom:!preview,touchZoom:!preview,keyboard:!preview,boxZoom:!preview}).setView([-34.77,-58.43],12);
   if(preview)map.attributionControl.setPrefix('<a href="https://leafletjs.com" title="Leaflet">Leaflet</a>');
   L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(map);
   const group=L.featureGroup().addTo(map),markers=new Map<string,L.Marker>();
   live.current={map,markers};
   for(const item of locations){
     const courses=item.url?coursesByLocation?.get(item.url):undefined;
     const marker=L.marker([item.lat,item.lng],{interactive:!preview,keyboard:!preview,title:preview?"":item.name+(courses?" · "+courses.length+" cursos":""),icon:L.divIcon({className:"institution-pin"+(courses?" course-map-pin":""),html:courses?"<span>"+courses.length+"</span>":'<span></span>',iconSize:courses?[32,32]:[24,24],iconAnchor:courses?[16,16]:[12,12],popupAnchor:[0,-13]})}).addTo(group);
     if(item.url&&!markers.has(item.url))markers.set(item.url,marker);
     if(preview)continue;
     const content=document.createElement("div");content.className="institution-popup";
     const header=document.createElement("div");header.className="institution-popup-header";
     const title=document.createElement("strong");title.textContent=item.name;header.append(title);
     const close=document.createElement("button");close.className="institution-popup-close";close.type="button";close.setAttribute("aria-label","Cerrar detalle del mapa");
     const icon=document.createElement("img");icon.src=closeIcon;icon.alt="";close.append(icon);
     close.addEventListener("click",e=>{e.stopPropagation();marker.closePopup();marker.getElement()?.focus({preventScroll:true})});header.append(close);content.append(header);
     const paragraph=document.createElement("p");paragraph.textContent=item.address||item.locality||item.info;content.append(paragraph);
     if(courses){
      const label=document.createElement("p");label.className="course-popup-count";label.textContent=courses.length+" "+(courses.length===1?"curso disponible":"cursos disponibles");content.append(label);
      const links=document.createElement("div");links.className="course-map-popup-list";
      for(const course of courses){const link=document.createElement("a");link.href=courseRoute(course);link.textContent=course.name;links.append(link)}
      content.append(links);
     }else if(item.url){const link=document.createElement("a");link.href=fromSource(item.url);link.textContent="Ver institución";content.append(link);}
     marker.bindPopup(content,{closeButton:false,className:"institution-map-popup",maxWidth:Math.min(280,Math.max(120,map.getSize().x-48)),minWidth:120,autoPan:true,autoPanPadding:[20,20]});
     marker.on("click",()=>{if(item.url)selectRef.current?.(item.url)});
   }
   if(group.getLayers().length)map.fitBounds(group.getBounds(),{padding:[24,24],maxZoom:preview?16:14,animate:false});
   const observer=new ResizeObserver(()=>map.invalidateSize({animate:false,pan:false}));observer.observe(ref.current);
   return ()=>{observer.disconnect();live.current=null;map.stop();map.remove();};
 },[locations,preview,coursesByLocation]);
 useEffect(()=>{
  if(preview||!live.current)return;
  const {map,markers}=live.current;
  for(const [url,marker] of markers)marker.getElement()?.classList.toggle("is-selected",url===selectedUrl);
  const marker=selectedUrl?markers.get(selectedUrl):undefined;
  if(marker&&!marker.isPopupOpen()){map.panTo(marker.getLatLng(),{animate:false});marker.openPopup()}
 },[selectedUrl,selectionVersion,locations,preview]);
 return <div ref={ref} className={"map"+(preview?" map-preview":"")} role="region" aria-label={preview?"Ubicación de la institución":coursesByLocation?"Mapa de cursos":"Mapa de instituciones formativas"}/>;
}
