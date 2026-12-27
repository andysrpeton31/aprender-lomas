import {useLayoutEffect,useState,type RefObject} from "react";

const VIEWPORT_MARGIN=50;
// At least one usable option plus the panel's border and padding.
const MIN_USABLE_HEIGHT=64;

export function useDropdownGeometry(anchor:RefObject<HTMLElement|null>,open:boolean,gap:number,maxHeight:number,smallMaxHeight=maxHeight){
 const [geometry,setGeometry]=useState({above:false,height:0});
 useLayoutEffect(()=>{
  if(!open)return;
  const rect=anchor.current?.getBoundingClientRect();if(!rect)return;
  const viewport=window.visualViewport;
  const top=viewport?.offsetTop??0,bottom=top+(viewport?.height??window.innerHeight);
  const below=Math.max(0,Math.floor(bottom-VIEWPORT_MARGIN-rect.bottom-gap));
  const above=Math.max(0,Math.floor(rect.top-gap-top-VIEWPORT_MARGIN));
  const flip=below<MIN_USABLE_HEIGHT&&above>below;
  const cap=matchMedia("(max-width:720px)").matches?smallMaxHeight:maxHeight;
  // Snapshot on opening. The absolute panel travels with its control on page scroll
  // without resizing or flipping; remaining content scrolls within the panel.
  const height=Math.min(cap,flip?above:below);
  setGeometry(previous=>previous.above===flip&&previous.height===height?previous:{above:flip,height});
 },[anchor,open,gap,maxHeight,smallMaxHeight]);
 return geometry;
}
