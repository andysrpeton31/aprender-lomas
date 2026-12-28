import {useLayoutEffect,useState,type RefObject} from "react";

const VIEWPORT_MARGIN=50;
// Enough room for search, options and the confirmation footer on a long filter.
const MIN_USABLE_HEIGHT=240;

export function dropdownPlacement(below:number,above:number,cap:number){
 // Prioritize downward opening once the minimum fits. If neither side fits,
 // use the larger available space rather than forcing an unusable direction.
 const flip=below<Math.min(MIN_USABLE_HEIGHT,cap)&&above>below;
 return {above:flip,height:Math.min(cap,flip?above:below)};
}

export function useDropdownGeometry(anchor:RefObject<HTMLElement|null>,open:boolean,gap:number,maxHeight:number,smallMaxHeight=maxHeight){
 const [geometry,setGeometry]=useState({above:false,height:0});
 useLayoutEffect(()=>{
  if(!open)return;
  const rect=anchor.current?.getBoundingClientRect();if(!rect)return;
  const viewport=window.visualViewport;
  const top=viewport?.offsetTop??0,bottom=top+(viewport?.height??window.innerHeight);
  const below=Math.max(0,Math.floor(bottom-VIEWPORT_MARGIN-rect.bottom-gap));
  const above=Math.max(0,Math.floor(rect.top-gap-top-VIEWPORT_MARGIN));
  const cap=matchMedia("(max-width:720px)").matches?smallMaxHeight:maxHeight;
  // Snapshot on opening. The absolute panel travels with its control on page scroll
  // without resizing or flipping; remaining content scrolls within the panel.
  const next=dropdownPlacement(below,above,cap);
  setGeometry(previous=>previous.above===next.above&&previous.height===next.height?previous:next);
 },[anchor,open,gap,maxHeight,smallMaxHeight]);
 return geometry;
}
