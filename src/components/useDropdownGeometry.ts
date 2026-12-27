import {useLayoutEffect,useState,type RefObject} from "react";

const VIEWPORT_MARGIN=50;
// At least one usable option plus the panel's border and padding.
const MIN_USABLE_HEIGHT=64;

export function useDropdownGeometry(anchor:RefObject<HTMLElement|null>,open:boolean,gap:number){
 const [geometry,setGeometry]=useState({above:false,height:0});
 useLayoutEffect(()=>{
  if(!open)return;
  const measure=()=>{
   const rect=anchor.current?.getBoundingClientRect();if(!rect)return;
   const viewport=window.visualViewport;
   const top=viewport?.offsetTop??0,bottom=top+(viewport?.height??window.innerHeight);
   const below=Math.max(0,Math.floor(bottom-VIEWPORT_MARGIN-rect.bottom-gap));
   const above=Math.max(0,Math.floor(rect.top-gap-top-VIEWPORT_MARGIN));
   // Prefer down, regardless of space above; flip only if down cannot fit a usable row.
   const flip=below<MIN_USABLE_HEIGHT&&above>below;
   const height=flip?above:below;
   setGeometry(previous=>previous.above===flip&&previous.height===height?previous:{above:flip,height});
  };
  measure();
  const observer=new ResizeObserver(measure);if(anchor.current)observer.observe(anchor.current);
  window.addEventListener("resize",measure);
  window.addEventListener("scroll",measure,true);
  window.visualViewport?.addEventListener("resize",measure);
  window.visualViewport?.addEventListener("scroll",measure);
  return()=>{observer.disconnect();window.removeEventListener("resize",measure);window.removeEventListener("scroll",measure,true);window.visualViewport?.removeEventListener("resize",measure);window.visualViewport?.removeEventListener("scroll",measure)};
 },[anchor,open,gap]);
 return geometry;
}
