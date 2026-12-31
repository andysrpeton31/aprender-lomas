import {useEffect,useRef,useState} from "react";
import {Icon} from "./UI";

const threshold=400;

// Only content viewports participate, not individual filter options, carousels,
// map popups or other independently scrollable controls.
function listingScrollers(){
 return Array.from(document.querySelectorAll<HTMLElement>(
  '.catalogue-shell[data-view="list"] :is(.results,.listing-grid,.directory-results)'
 )).filter(el=>el.scrollHeight>el.clientHeight+1&&/^(auto|scroll)$/.test(getComputedStyle(el).overflowY));
}

export function BackToTop({routeKey}:{routeKey:number}){
 const button=useRef<HTMLButtonElement>(null);
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  let frame=0;
  const update=()=>{
   frame=0;
   setVisible(window.scrollY>threshold||listingScrollers().some(el=>el.scrollTop>threshold));
   const node=button.current;if(!node)return;
   // Preserve access to Leaflet attribution and controls on narrow viewports.
   const rect=node.getBoundingClientRect();
   const previous=parseFloat(node.style.getPropertyValue("--back-to-top-map-offset"))||0;
   const base={top:rect.top+previous,bottom:rect.bottom+previous,left:rect.left,right:rect.right};
   let offset=0;
   const controls=Array.from(document.querySelectorAll<HTMLElement>(".map .leaflet-control, .map .leaflet-popup-close-button"))
    .map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>base.left&&r.left<base.right)
    .sort((a,b)=>b.top-a.top);
   for(const control of controls){
    if(control.bottom>base.top-offset&&control.top<base.bottom-offset)
     offset=Math.max(offset,base.bottom-control.top+8);
   }
   node.style.setProperty("--back-to-top-map-offset",Math.min(offset,Math.max(0,base.top-8))+"px");
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
  // Capture scroll events from nested result viewports as well as the document.
  window.addEventListener("scroll",schedule,{capture:true,passive:true});
  window.addEventListener("resize",schedule);
  const observer=new ResizeObserver(schedule);
  const main=document.getElementById("main");if(main)observer.observe(main);
  update();
  return()=>{window.removeEventListener("scroll",schedule,true);window.removeEventListener("resize",schedule);observer.disconnect();if(frame)cancelAnimationFrame(frame)};
 },[routeKey]);
 const goUp=()=>{
  const behavior=matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth";
  document.getElementById("main")?.focus({preventScroll:true});
  listingScrollers().forEach(el=>el.scrollTo({top:0,behavior}));
  window.scrollTo({top:0,behavior});
 };
 return <button ref={button} type="button" className="back-to-top" data-visible={visible}
  aria-label="Volver arriba" title="Volver arriba" aria-hidden={!visible} tabIndex={visible?0:-1} onClick={goUp}>
  <Icon name="arrow_upward"/>
 </button>;
}
