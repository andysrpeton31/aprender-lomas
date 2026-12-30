import {useLayoutEffect,useState,type RefObject} from "react";

const VIEWPORT_MARGIN=50;

export function dropdownPlacement(below:number,above:number,cap:number,minimum:number){
 // Prefer down if the minimum useful content fits. On extremely short
 // viewports, choose the larger side without overflowing either edge.
 const flip=below<Math.min(minimum,cap)&&above>below;
 return {above:flip,height:Math.min(cap,flip?above:below)};
}

// Include search, padding and actions in both limits, then measure real option rows.
export function measureDropdownRows(panel:HTMLElement,rowSelector:string){
 const rows=Array.from(panel.querySelectorAll<HTMLElement>(rowSelector));
 const scroll=panel.querySelector<HTMLElement>(".choice-options")??panel;
 const savedMax=panel.style.maxHeight,savedScrollMax=scroll.style.maxHeight,savedOverflow=scroll.style.overflowY;
 const compact=panel.classList.contains("compact-menu");
 panel.classList.remove("compact-menu");
 panel.style.maxHeight="none";
 scroll.style.maxHeight="none";
 scroll.style.overflowY="visible";
 const full=panel.getBoundingClientRect().height;
 const heightFor=(count:number)=>Math.ceil(Math.max(0,full-(rows.length>count?rows.at(-1)!.getBoundingClientRect().bottom-rows[count-1].getBoundingClientRect().bottom:0)));
 const result={minimum:heightFor(1),maximum:heightFor(5)};
 panel.style.maxHeight=savedMax;
 scroll.style.maxHeight=savedScrollMax;
 scroll.style.overflowY=savedOverflow;
 if(compact)panel.classList.add("compact-menu");
 return result;
}

export function useDropdownGeometry(anchor:RefObject<HTMLElement|null>,panel:RefObject<HTMLElement|null>,rowSelector:string,open:boolean,gap:number,maxHeight:number,smallMaxHeight=maxHeight){
 const [geometry,setGeometry]=useState({above:false,height:0,minimum:0});
 useLayoutEffect(()=>{
  if(!open)return;
  const rect=anchor.current?.getBoundingClientRect();if(!rect||!panel.current)return;
  const viewport=window.visualViewport;
  const top=viewport?.offsetTop??0,bottom=top+(viewport?.height??window.innerHeight);
  const below=Math.max(0,Math.floor(bottom-VIEWPORT_MARGIN-rect.bottom-gap));
  const above=Math.max(0,Math.floor(rect.top-gap-top-VIEWPORT_MARGIN));
  const cap=matchMedia("(max-width:720px)").matches?smallMaxHeight:maxHeight;
  const {minimum,maximum}=measureDropdownRows(panel.current,rowSelector);
  // Snapshot on opening. Scrolling never changes height or direction.
  const next={...dropdownPlacement(below,above,Math.min(cap,maximum),minimum),minimum};
  setGeometry(previous=>previous.above===next.above&&previous.height===next.height&&previous.minimum===next.minimum?previous:next);
 },[anchor,panel,rowSelector,open,gap,maxHeight,smallMaxHeight]);
 return geometry;
}
