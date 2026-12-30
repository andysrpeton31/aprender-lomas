import {googleMapsHref} from "../data/mapLinks";
import {useEffect,useRef} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import {clusterLevel,clusterTotal} from "../data/cluster";
import {displayCourseName,courseEdition} from "../data/courseEditions";
import {isCatalogue,rememberResults,readResults,mapForHash} from "../data/navigation";
import {iconMask,materialIcons} from "./materialIcons";
import type {Location,Course} from "../data/types";
import {fromSource,courseRoute} from "../routes";

import type {NearArea,GeoPoint} from "../data/nearby";
type Props={nearArea?:NearArea|null;nearPoint?:GeoPoint|null;locations:Location[];preview?:boolean;selectedUrl?:string;selectionVersion?:number;onSelect?:(url:string)=>void;coursesByLocation?:ReadonlyMap<string,readonly Course[]>};
export default function InstitutionMap({locations,preview=false,selectedUrl,selectionVersion,onSelect,coursesByLocation,nearArea,nearPoint}:Props){
 const ref=useRef<HTMLDivElement>(null);
 const live=useRef<{map:L.Map;markers:Map<string,L.Marker>;cluster:L.MarkerClusterGroup|null}|null>(null);
 const nearView=useRef<{lat:number;lng:number}|null>(null);
 const nearCircle=useRef<L.Circle|null>(null);
 const selectRef=useRef(onSelect);selectRef.current=onSelect;
 const nearLat=nearArea?.lat,nearLng=nearArea?.lng;
 useEffect(()=>{
   if(!ref.current)return;
   const animate=!preview&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   const map=L.map(ref.current,{scrollWheelZoom:false,zoomAnimation:animate,fadeAnimation:animate,markerZoomAnimation:animate,dragging:!preview,zoomControl:!preview,doubleClickZoom:!preview,touchZoom:!preview,keyboard:!preview,boxZoom:!preview}).setView([-34.77,-58.43],12);
   // A page scroll must finish before the same wheel can zoom the map.
   // Hit-test the last pointer position, including when the page moves beneath it.
   let disposeWheel=()=>{};
   if(!preview){
    const container=map.getContainer(),idleMs=450;
    let pointer:{x:number;y:number}|null=null,timer:number|undefined,lastPageMotion=-Infinity,ready=false;
    const cancel=()=>{window.clearTimeout(timer);timer=undefined};
    const setReady=(next:boolean)=>{
     if(next!==ready){ready=next;if(next)map.scrollWheelZoom.enable();else map.scrollWheelZoom.disable()}
     container.dataset.wheelReady=String(ready);
    };
    const overMap=()=>!!pointer&&container.contains(document.elementFromPoint(pointer.x,pointer.y));
    const reconcile=()=>{
     cancel();
     if(!overMap()){setReady(false);return}
     const remaining=idleMs-(performance.now()-lastPageMotion);
     if(remaining>0){setReady(false);timer=window.setTimeout(reconcile,Math.ceil(remaining))}
     else setReady(true);
    };
    const pageMotion=()=>{lastPageMotion=performance.now();setReady(false);cancel();if(pointer)timer=window.setTimeout(reconcile,idleMs)};
    const onPointer=(e:PointerEvent)=>{if(e.pointerType!=="mouse"&&e.pointerType!=="pen")return;pointer={x:e.clientX,y:e.clientY};reconcile()};
    const onWheel=(e:WheelEvent)=>{
     pointer={x:e.clientX,y:e.clientY};
     if(ready&&overMap())return; // Leaflet consumes intentional map zoom.
     pageMotion(); // Reset the idle timer for every wheel event in a page-scroll gesture.
    };
    const onLeave=()=>{cancel();setReady(false)};
    const onExit=(e:PointerEvent)=>{if(!e.relatedTarget){pointer=null;onLeave()}};
    const onBlur=()=>{pointer=null;onLeave()};
    const onPress=(e:PointerEvent)=>{if(e.pointerType==="mouse"||e.pointerType==="pen"){pointer={x:e.clientX,y:e.clientY};cancel();setReady(true)}};
    setReady(false);
    window.addEventListener("pointermove",onPointer,{passive:true});
    window.addEventListener("pointerout",onExit,{passive:true});
    window.addEventListener("wheel",onWheel,{capture:true,passive:true});
    window.addEventListener("scroll",pageMotion,{passive:true});
    window.addEventListener("blur",onBlur);
    container.addEventListener("pointerleave",onLeave);
    container.addEventListener("pointerdown",onPress);
    disposeWheel=()=>{
     onBlur();
     window.removeEventListener("pointermove",onPointer);
     window.removeEventListener("pointerout",onExit);
     window.removeEventListener("wheel",onWheel,true);
     window.removeEventListener("scroll",pageMotion);
     window.removeEventListener("blur",onBlur);
     container.removeEventListener("pointerleave",onLeave);
     container.removeEventListener("pointerdown",onPress);
    };
   }
   if(preview)map.attributionControl.setPrefix('<a href="https://leafletjs.com" title="Leaflet">Leaflet</a>');
   L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(map);
   live.current={map,markers:new Map(),cluster:null};
   const updateZoom=()=>{map.getContainer().dataset.mapZoom=String(map.getZoom())};
   updateZoom();map.on("zoomend",updateZoom);
   const observer=new ResizeObserver(()=>map.invalidateSize({animate:false,pan:false}));observer.observe(ref.current);
   return ()=>{disposeWheel();observer.disconnect();live.current=null;nearView.current=null;nearCircle.current=null;map.stop();map.remove()};
 },[preview]);
 // Markers may change with each slider step, but the map and its tiles stay mounted.
 useEffect(()=>{
   if(!live.current)return;
   const {map}=live.current;
   const animate=!preview&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   const weights=new WeakMap<L.Marker,number>();
   const cluster=preview?null:L.markerClusterGroup({maxClusterRadius:54,showCoverageOnHover:false,spiderfyOnMaxZoom:true,zoomToBoundsOnClick:true,animate,spiderfyDistanceMultiplier:1.4,iconCreateFunction:node=>{
     const count=clusterTotal(node.getAllChildMarkers().map(m=>weights.get(m)||1));
     return L.divIcon({className:"map-cluster map-cluster-"+clusterLevel(count),html:"<span aria-label=\""+count+" "+(coursesByLocation?"cursos":"sedes")+"\">"+count+"</span>",iconSize:[48,48]});
   }});
   const group=cluster||L.featureGroup();const markers=new Map<string,L.Marker>();
   live.current={map,markers,cluster};
   for(const item of locations){
     const courses=item.url?coursesByLocation?.get(item.url):undefined;
     const markerSymbol=courses?"school":"account_balance";
     const glyph=iconMask(markerSymbol).maskImage.replace(/"/g,"&quot;");
     const marker=L.marker([item.lat,item.lng],{interactive:!preview,keyboard:!preview,title:preview?"":item.name+(courses?" · "+courses.length+" cursos":""),icon:L.divIcon({className:"institution-pin map-drop"+(courses?" course-map-pin":""),html:'<div class="map-drop-shape"></div><div class="map-drop-glyph" data-icon="'+markerSymbol+'" aria-hidden="true" style="mask-image:'+glyph+';-webkit-mask-image:'+glyph+'"></div>',iconSize:[36,44],iconAnchor:[18,42],popupAnchor:[0,-42]})});
     weights.set(marker,courses?.length||1);group.addLayer(marker);
     if(item.url&&!markers.has(item.url))markers.set(item.url,marker);
     if(preview)continue;
     const content=document.createElement("div");content.className="institution-popup";
     const header=document.createElement("div");header.className="institution-popup-header";
     const title=document.createElement("strong");title.textContent=item.name;header.append(title);
     const close=document.createElement("button");close.className="institution-popup-close";close.type="button";close.setAttribute("aria-label","Cerrar detalle del mapa");
     const icon=document.createElement("img");icon.src=materialIcons.close;icon.dataset.icon="close";icon.alt="";close.append(icon);
     close.addEventListener("click",e=>{e.stopPropagation();marker.closePopup();marker.getElement()?.focus({preventScroll:true})});header.append(close);content.append(header);
     const paragraph=document.createElement("p");paragraph.textContent=item.address||item.locality||item.info;content.append(paragraph);
     if(courses){
      const label=document.createElement("p");label.className="course-popup-count";label.textContent=courses.length+" "+(courses.length===1?"curso disponible":"cursos disponibles");content.append(label);
      const links=document.createElement("div");links.className="course-map-popup-list";
      for(const course of courses){const link=document.createElement("a");link.href=courseRoute(course);link.textContent=displayCourseName(course.name)+(courseEdition(course)?" · "+courseEdition(course):"");link.addEventListener("click",rememberResults);links.append(link)}
      content.append(links);
     }else if(item.url){const link=document.createElement("a");link.href=fromSource(item.url);link.textContent="Ver institución";content.append(link);}
     const mapsLink=document.createElement("a");mapsLink.href=googleMapsHref(item.address||item.name,item);mapsLink.target="_blank";mapsLink.rel="noopener noreferrer";mapsLink.textContent="Ver en el mapa";content.append(mapsLink);
     marker.bindPopup(content,{closeButton:false,className:"institution-map-popup",maxWidth:Math.min(280,Math.max(120,map.getSize().x-48)),minWidth:120,autoPan:true,autoPanPadding:[20,20]});
     marker.on("click",()=>{if(item.url)selectRef.current?.(item.url)});
   }
   group.addTo(map);
   const mapHash=location.hash;
   const saved=!nearArea&&coursesByLocation&&isCatalogue(mapHash)?mapForHash(mapHash,history.state?.map,readResults()?.map):undefined;
   if(nearArea){
    // Frame a fixed 5 km area once per location, irrespective of the selected radius.
    if(nearView.current?.lat!==nearArea.lat||nearView.current?.lng!==nearArea.lng){
     const baseline=L.circle([nearArea.lat,nearArea.lng],{radius:5000});
     // Circle bounds require the current projection; briefly add an invisible layer.
     baseline.setStyle({opacity:0,fillOpacity:0}).addTo(map);
     map.fitBounds(baseline.getBounds(),{padding:[24,24],maxZoom:14,animate:false});
     baseline.remove();
     nearView.current={lat:nearArea.lat,lng:nearArea.lng};
    }
   }else{
    nearView.current=null;
    if(saved)map.setView([saved.lat,saved.lng],saved.zoom,{animate:false});
    else if(group.getLayers().length)map.fitBounds(group.getBounds(),{padding:[24,24],maxZoom:preview?16:14,animate:false});
    else map.setView([-34.77,-58.43],12,{animate:false});
   }
   const rememberMap=()=>{if(!nearArea&&coursesByLocation&&isCatalogue(mapHash)&&location.hash===mapHash){const center=map.getCenter();history.replaceState({...history.state,map:{hash:mapHash,lat:center.lat,lng:center.lng,zoom:map.getZoom()}},"",location.href);rememberResults()}};
   map.on("moveend zoomend",rememberMap);
   return ()=>{map.off("moveend zoomend",rememberMap);group.remove()};
 },[locations,preview,coursesByLocation,nearLat,nearLng]);
 // An optional reference point can be shown independently of the radius.
 useEffect(()=>{
  if(!live.current||!nearPoint||preview)return;
  const point=L.circleMarker([nearPoint.lat,nearPoint.lng],{radius:7,color:"#fff",weight:2,fillColor:"#1768d4",fillOpacity:1,className:"near-reference-point",interactive:false}).addTo(live.current.map);
  return ()=>{point.remove()};
 },[nearPoint,preview]);
 // Radius changes only resize the existing SVG circle, never the viewport.
 useEffect(()=>{
   if(!live.current)return;
   const {map}=live.current;
   if(!nearArea){nearCircle.current?.remove();nearCircle.current=null;return}
   if(nearCircle.current)nearCircle.current.setLatLng([nearArea.lat,nearArea.lng]).setRadius(nearArea.radiusKm*1000);
   else nearCircle.current=L.circle([nearArea.lat,nearArea.lng],{radius:nearArea.radiusKm*1000,className:"near-radius-circle",color:"#0074A8",fillOpacity:.06,weight:2,interactive:false}).addTo(map);
 },[nearArea,preview]);
 useEffect(()=>{
  if(preview||!live.current)return;
  const {map,markers,cluster}=live.current;
  for(const [url,marker] of markers)marker.getElement()?.classList.toggle("is-selected",url===selectedUrl);
  const marker=selectedUrl?markers.get(selectedUrl):undefined;
  if(marker&&!marker.isPopupOpen()){if(cluster)cluster.zoomToShowLayer(marker,()=>marker.openPopup());else{map.panTo(marker.getLatLng(),{animate:false});marker.openPopup()}}
 },[selectedUrl,selectionVersion,locations,preview]);
 return <div ref={ref} className={"map"+(preview?" map-preview":"")} role="region" aria-label={preview?"Ubicación de la institución":coursesByLocation?"Mapa de cursos":"Mapa de instituciones formativas"}/>;
}
