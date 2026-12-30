import {useEffect,useLayoutEffect,useId,useRef,useState,type CSSProperties,type ReactNode,type PointerEvent as ReactPointerEvent,type RefObject} from "react";
import {createPortal} from "react-dom";
import {Button} from "./UI";
import {iconMask,type MaterialIconName} from "./materialIcons";
import {dropdownPlacement,measureDropdownRows,useDropdownGeometry} from "./useDropdownGeometry";
import {normalizeSearch} from "../data/search";
const ChoiceMark=({multi,checked}:{multi:boolean;checked:boolean})=>{
 const name:MaterialIconName=multi?(checked?"check_box":"check_box_outline_blank"):(checked?"radio_button_checked":"radio_button_unchecked");
 return <span aria-hidden="true" className={"choice-mark"+(checked?" checked":"")} data-icon={name} style={iconMask(name)}/>;
};
export const FilterIcon=({name}:{name:"close"|"tune"|"chevron"})=>{
 const symbol=name==="chevron"?"expand_more":name;
 return <span className="filter-symbol" aria-hidden="true" data-icon={symbol} style={iconMask(symbol)}/>;
};
export function useCompactFilters(){
 const [compact,setCompact]=useState(()=>matchMedia("(max-width:850px)").matches);
 useEffect(()=>{const mq=matchMedia("(max-width:850px)");const update=()=>setCompact(mq.matches);mq.addEventListener("change",update);update();return()=>mq.removeEventListener("change",update)},[]);
 return compact;
}
type ChoicesProps={label:string;options:string[];values:string[];onChange:(v:string[])=>void;placeholder:string;multi?:boolean;allowEmpty?:boolean};
function ChoiceList({label,options,values,onChange,placeholder,multi=false,allowEmpty=true,onDone,externalQuery=""}:{onDone?:()=>void;externalQuery?:string}&ChoicesProps){
 const id=useId(),[query,setQuery]=useState("");
 const shown=options.filter(o=>normalizeSearch(o).includes(normalizeSearch(query))&&normalizeSearch(o).includes(normalizeSearch(externalQuery)));
 const choose=(option:string)=>{onChange(multi?(values.includes(option)?values.filter(v=>v!==option):[...values,option]):option?[option]:[]);if(!multi)onDone?.()};
 return <div className="filter-choices">
  {options.length>9&&<div className="filter-option-search-wrap"><input type="search" className="filter-option-search input-l" aria-label={"Buscar opciones de "+label} placeholder="Buscar opción" value={query} onChange={e=>setQuery(e.target.value)}/><span className="filter-option-search-icon" aria-hidden="true"><span className="filter-symbol" data-icon="search" style={iconMask("search")}/></span></div>}
  <div className="choice-options" role="group" aria-label={"Opciones de "+label}>
   {!multi&&allowEmpty&&!externalQuery&&<label className="choice-option"><span>{placeholder}</span><input type="radio" name={id} checked={!values.length} onChange={()=>choose("")}/><ChoiceMark multi={false} checked={!values.length}/></label>}
   {shown.map(option=><label className="choice-option" key={option}><span>{option}</span><input type={multi?"checkbox":"radio"} name={multi?undefined:id} checked={values.includes(option)} onChange={()=>choose(option)}/><ChoiceMark multi={multi} checked={values.includes(option)}/></label>)}
   {!shown.length&&<p className="choice-empty">No encontramos opciones.</p>}
  </div>
 </div>
}

// Catalogue triggers use viewport-aligned menus, with a 50px bottom margin
// consistent with the site's dropdown geometry and a 16px horizontal safe inset.
function useCataloguePanel(trigger:RefObject<HTMLButtonElement|null>,panel:RefObject<HTMLDivElement|null>,open:boolean,preferredWidth:number,endAligned=false){
 const [style,setStyle]=useState<CSSProperties>({});
 useLayoutEffect(()=>{
  if(!open||!trigger.current||!panel.current)return;
  const target=trigger.current,menu=panel.current;
  const initial=target.getBoundingClientRect(),v=window.visualViewport;
  const left=(v?.offsetLeft??0)+16,right=(v?.offsetLeft??0)+(v?.width??innerWidth)-16;
  const forward=right-initial.left,backward=initial.right-left;
  const alignEnd=endAligned||(forward<preferredWidth&&backward>forward);
  const width=Math.max(0,Math.min(Math.max(initial.width,preferredWidth),alignEnd?backward:forward));
  // Measure at the actual menu width before paint (long options may wrap).
  const previousWidth=menu.style.width;menu.style.width=width+"px";
  const limits=endAligned?{minimum:menu.querySelector(".catalogue-advanced-search")?188:112,maximum:420}:measureDropdownRows(menu,".choice-option");
  menu.style.width=previousWidth;
  const viewportTop=v?.offsetTop??0,viewportBottom=viewportTop+(v?.height??innerHeight);
  const below=Math.max(0,Math.floor(viewportBottom-50-initial.bottom-6));
  const above=Math.max(0,Math.floor(initial.top-viewportTop-50-6));
  const placement=dropdownPlacement(below,above,limits.maximum,limits.minimum);
  // Height and direction are frozen for the lifetime of this opening.
  // Only the origin follows its anchor (including when the toolbar sticks).
  const place=()=>{
   const rect=target.getBoundingClientRect();
   setStyle({position:"fixed",left:alignEnd?rect.right-width:rect.left,right:"auto",
    top:placement.above?"auto":rect.bottom+6,bottom:placement.above?innerHeight-rect.top+6:"auto",width,maxHeight:placement.height});
  };
  place();window.addEventListener("scroll",place,true);window.addEventListener("resize",place);window.visualViewport?.addEventListener("resize",place);
  return()=>{window.removeEventListener("scroll",place,true);window.removeEventListener("resize",place);window.visualViewport?.removeEventListener("resize",place)};
 },[trigger,panel,open,preferredWidth,endAligned]);
 return style;
}
export function AdvancedFilterPopover({open,onOpen,onClose,onApply,onClear,count,activeCount,applyDisabled,children,mobile,title="Filtrar cursos"}:{title?:string;open:boolean;onOpen:()=>void;onClose:()=>void;onApply:()=>void;onClear:()=>void;count:number;activeCount:number;applyDisabled:boolean;children:ReactNode;mobile:boolean}){
 const anchor=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),id=useId();
 const style=useCataloguePanel(trigger,panel,open&&!mobile,728,true);
 const closeRef=useRef(onClose);closeRef.current=onClose;
 useEffect(()=>{
  if(!open||mobile)return;
  const outside=(event:PointerEvent)=>{if(!anchor.current?.contains(event.target as Node))closeRef.current()};
  const escape=(event:KeyboardEvent)=>{if(event.key==="Escape"){event.preventDefault();closeRef.current();trigger.current?.focus({preventScroll:true})}};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)};
 },[open,mobile]);
 return <div className="filter-control catalogue-more-control" ref={anchor}>
  <button ref={trigger} type="button" className={"filter-trigger catalogue-more-trigger"+(activeCount?" has-value":"")+(open?" is-open":"")} aria-label="Más filtros" aria-description={activeCount?activeCount+" filtros activos":undefined} aria-expanded={open} aria-haspopup={mobile?"dialog":undefined} aria-controls={open&&!mobile?id:undefined} onClick={()=>open?onClose():onOpen()}><span className="filter-trigger-text">Más filtros</span><span className={"filter-count-badge"+(!activeCount?" is-empty":"")} aria-hidden={!activeCount}>{activeCount||0}</span><FilterIcon name="chevron"/></button>
  {open&&!mobile&&<div ref={panel} id={id} role="region" aria-label={title} className="filter-menu catalogue-advanced-menu" style={style}>
   <FadingFilterScroll className="catalogue-advanced-scroll">{children}</FadingFilterScroll>
   <div className="filter-menu-actions catalogue-advanced-actions"><Button variant="tertiary" onClick={onClear}>Limpiar</Button><Button disabled={applyDisabled} onClick={()=>{onApply();trigger.current?.focus({preventScroll:true})}}>Ver resultados ({count})</Button></div>
  </div>}
 </div>
}

export function FilterDropdown(props:ChoicesProps&{inline?:boolean;compact?:boolean;catalogue?:boolean;hideLabel?:boolean;initialOpen?:boolean;externalQuery?:string;forceOpen?:boolean}){
 const {label,values,placeholder,inline=false,multi=false,compact=false,catalogue=false,hideLabel=false,initialOpen=false,externalQuery="",forceOpen=false}=props,[open,setOpen]=useState(initialOpen),[draft,setDraft]=useState<string[]>([]);
 const mobile=useCompactFilters(),id=useId(),anchor=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null);
 const geometry=useDropdownGeometry(trigger,panel,".choice-option",open&&!mobile&&!inline&&!catalogue,6,360);
 // A catalogue sidebar can scroll independently when expanded. Position the
 // dropdown against its trigger in viewport coordinates so it isn't clipped.
 const preferredWidth=Math.min(600,Math.max(256,...props.options.map(option=>Math.ceil(option.length*8.1+66))));
 const catalogueStyle=useCataloguePanel(trigger,panel,open&&!mobile&&!inline&&catalogue,preferredWidth);
 const [floatingStyle,setFloatingStyle]=useState<CSSProperties>({});
 useLayoutEffect(()=>{
  const target=trigger.current;
  if(!open||mobile||inline||catalogue||!target?.closest(".catalogue-shell .filter-sidebar")){setFloatingStyle({});return}
  const place=()=>{
   const rect=target.getBoundingClientRect();
   setFloatingStyle({position:"fixed",left:rect.left,right:"auto",width:rect.width,
    top:geometry.above?"auto":rect.bottom+6,bottom:geometry.above?window.innerHeight-rect.top+6:"auto"});
  };
  place();window.addEventListener("scroll",place,true);window.addEventListener("resize",place);
  window.visualViewport?.addEventListener("resize",place);
  return()=>{window.removeEventListener("scroll",place,true);window.removeEventListener("resize",place);window.visualViewport?.removeEventListener("resize",place)};
 },[open,mobile,inline,catalogue,geometry.above]);
 const close=(restore=false)=>{setOpen(false);if(restore)trigger.current?.focus({preventScroll:true})};
 const previousMobile=useRef(mobile);
 useEffect(()=>{if(previousMobile.current!==mobile){setOpen(false);previousMobile.current=mobile}},[mobile]);
 useEffect(()=>{
  if(!open||mobile||inline)return;
  const outside=(e:PointerEvent)=>{if(!anchor.current?.contains(e.target as Node))setOpen(false)};
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();setOpen(false);trigger.current?.focus({preventScroll:true})}};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)};
 },[open,mobile,inline]);
 const triggerText=multi?label:compact?(values.length&&!multi?values[0]:label+(values.length?" ("+values.length+")":"")):values.length?(multi&&values.length>1?values.length+" seleccionadas":values[0]):placeholder;
 const begin=()=>{if(open){close();return}setDraft([...values]);setOpen(true)};
 const apply=()=>{props.onChange(draft);close(true)};
 return <div className={"filter-control"+(inline?" inline":"")}>
  {inline?<><button type="button" className={"filter-trigger"+(values.length?" has-value":"")+(open?" is-open":"")} aria-expanded={open||forceOpen} aria-label={label} onClick={()=>setOpen(v=>!v)}><span>{label}{values.length?" ("+values.length+")":""}</span><FilterIcon name="chevron"/></button>{(open||forceOpen)&&<ChoiceList {...props} externalQuery={externalQuery}/>}</>:<>
   {!compact&&!hideLabel&&<span className="filter-label">{label}</span>}
   <div ref={anchor} className="filter-anchor" onBlur={e=>{if(!mobile&&open&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close()}}>
    <button ref={trigger} type="button" className={"filter-trigger"+(values.length?" has-value":"")+(open?" is-open":"")} aria-label={label} aria-description={multi&&values.length?values.length+" seleccionadas":undefined} aria-haspopup={mobile?"dialog":undefined} aria-controls={open&&!mobile?id:undefined} aria-expanded={open} onClick={begin}>
     <span className="filter-trigger-text">{triggerText}</span>{multi&&<span className={"filter-count-badge"+(!values.length?" is-empty":"")} aria-hidden={!values.length}>{values.length||0}</span>}<FilterIcon name="chevron"/>
    </button>
    {open&&!mobile&&<div ref={panel} id={id} className={"filter-menu viewport-dropdown"+(catalogue?" catalogue-quick-menu":"")+(geometry.above&&!catalogue?" opens-up":"")+(!catalogue&&geometry.height<geometry.minimum?" compact-menu":"")} style={catalogue?catalogueStyle:{maxHeight:geometry.height,...floatingStyle}}>
     <ChoiceList {...props} values={multi?draft:values} onChange={multi?setDraft:props.onChange} onDone={()=>close(true)}/>
     {multi&&<div className="filter-menu-actions"><Button onClick={apply}>Confirmar ({draft.length})</Button><Button variant="tertiary" onClick={()=>setDraft([])}>Limpiar</Button></div>}
    </div>}
   </div>
   {open&&mobile&&<FilterSheet title={label} onClose={()=>close()} onClear={()=>setDraft(props.allowEmpty===false?[placeholder]:[])} onApply={()=>{props.onChange(draft);close()}}><ChoiceList {...props} values={draft} onChange={setDraft}/></FilterSheet>}
  </>}
 </div>
}
export function FadingFilterScroll({className,children}:{className:string;children:ReactNode}){
 const frame=useRef<HTMLDivElement>(null),viewport=useRef<HTMLDivElement>(null),content=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const outer=frame.current,node=viewport.current,inner=content.current;if(!outer||!node||!inner)return;
  const update=()=>{outer.dataset.scrollTop=String(node.scrollTop>1);outer.dataset.scrollBottom=String(node.scrollTop+node.clientHeight<node.scrollHeight-1)};
  update();const observer=new ResizeObserver(update);observer.observe(node);observer.observe(inner);node.addEventListener("scroll",update,{passive:true});
  return()=>{observer.disconnect();node.removeEventListener("scroll",update)};
 },[]);
 return <div className="filter-scroll-frame" ref={frame}><div className={className+" filter-scroll-viewport"} ref={viewport}><div className="filter-scroll-content" ref={content}>{children}</div></div></div>;
}
export function FilterSheet({children,onClose,onApply,onClear,count,title="Filtrar cursos",hideFooter=false,applyDisabled=false}:{children:ReactNode;onClose:()=>void;onApply:()=>void;onClear:()=>void;count?:number;title?:string;hideFooter?:boolean;applyDisabled?:boolean}){
 const sheet=useRef<HTMLDivElement>(null),scrim=useRef<HTMLButtonElement>(null),grab=useRef<HTMLButtonElement>(null),gesture=useRef<{y:number;id:number;height:number;time:number}|null>(null),id=useId();
 const [motion,setMotion]=useState({offset:0,stretch:0,drag:false});
 const entrance=useRef<Animation|null>(null),exiting=useRef<Animation[]>([]),closing=useRef(false);
 const dismiss=(done:()=>void)=>{
  if(closing.current)return;closing.current=true;
  const node=sheet.current;if(!node||matchMedia("(prefers-reduced-motion: reduce)").matches){done();return}
  const from=getComputedStyle(node).transform,opacity=scrim.current?getComputedStyle(scrim.current).opacity:"0.44";
  entrance.current?.cancel();node.dataset.closing="true";
  const animation=node.animate([{transform:from==="none"?"translateY(0)":from},{transform:"translateY(calc(100% + 16px))"}],{duration:190,easing:"cubic-bezier(.45,0,.8,.3)",fill:"forwards"});
  exiting.current=[animation];
  if(scrim.current)exiting.current.push(scrim.current.animate([{opacity},{opacity:0}],{duration:190,easing:"ease-out",fill:"forwards"}));
  animation.onfinish=done;
 };
 useEffect(()=>{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)entrance.current=sheet.current?.animate([{transform:"translateY(100%)"},{transform:"translateY(0)"}],{duration:240,easing:"cubic-bezier(.22,.8,.3,1)"})||null;return()=>{entrance.current?.cancel();exiting.current.forEach(a=>a.cancel())}},[]);
 const closeRef=useRef(onClose);closeRef.current=()=>dismiss(onClose);
 useEffect(()=>{
  const previous=document.activeElement as HTMLElement|null,keyboard=!!previous?.matches(":focus-visible"),overflow=document.body.style.overflow,root=document.getElementById("root"),wasInert=root?.inert||false;
  document.body.style.overflow="hidden";if(root)root.inert=true;
  (keyboard?grab.current:sheet.current)?.focus({preventScroll:true});
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();closeRef.current();return}if(e.key==="Tab"){const nodes=[...sheet.current?.querySelectorAll<HTMLElement>("button:not([disabled]),input:not([disabled]),a[href]")||[]];const first=nodes[0],last=nodes.at(-1);if(document.activeElement===sheet.current||!sheet.current?.contains(document.activeElement)){e.preventDefault();(e.shiftKey?last:first)?.focus();return}if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};
  document.addEventListener("keydown",key);
  return()=>{document.body.style.overflow=overflow;if(root)root.inert=wasInert;document.removeEventListener("keydown",key);if(keyboard)previous?.focus({preventScroll:true})};
 },[]);

 const start=(e:ReactPointerEvent<HTMLButtonElement>)=>{if(closing.current||(e.button!==0&&e.pointerType==="mouse")||gesture.current)return;entrance.current?.cancel();gesture.current={y:e.clientY,id:e.pointerId,height:sheet.current?.offsetHeight||500,time:performance.now()};e.currentTarget.setPointerCapture(e.pointerId);setMotion({offset:0,stretch:0,drag:true});e.preventDefault()};
 const move=(e:ReactPointerEvent<HTMLButtonElement>)=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dy=e.clientY-g.y;setMotion({offset:Math.max(0,dy),stretch:dy<0?34*(1-Math.exp(dy/76)):0,drag:true});e.preventDefault()};
 const end=(e:ReactPointerEvent<HTMLButtonElement>,cancel=false)=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);const dy=e.clientY-g.y;if(!cancel&&(dy>Math.min(160,g.height*.24)||dy>60&&dy/Math.max(1,performance.now()-g.time)>.7))dismiss(onClose);else setMotion({offset:0,stretch:0,drag:false});e.preventDefault()};
 return createPortal(<div className="filter-sheet-layer">
  <button ref={scrim} type="button" className="filter-scrim" tabIndex={-1} aria-label="Cerrar selector" onClick={()=>dismiss(onClose)} style={{opacity:.44*Math.max(0,1-motion.offset/600)}}/>
  <div ref={sheet} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className={"filter-sheet"+(motion.drag?" dragging":"")} style={{"--sheet-offset":motion.offset+"px","--sheet-stretch":motion.stretch+"px"} as CSSProperties}>
   <button ref={grab} type="button" className="sheet-grab" aria-label="Deslizá hacia abajo para cerrar" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>end(e,true)} onLostPointerCapture={e=>{if(gesture.current)end(e,true)}} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();dismiss(onClose)}}}><span/></button>
   <div className="filter-sheet-heading"><h2 id={id}>{title}</h2><button type="button" className="filter-close" aria-label="Cerrar" onClick={()=>dismiss(onClose)}><FilterIcon name="close"/></button></div>
   <FadingFilterScroll className="filter-sheet-content">{children}</FadingFilterScroll>
   {!hideFooter&&<div className="filter-sheet-footer"><Button variant="tertiary" onClick={onClear}>Limpiar</Button><Button disabled={applyDisabled} onClick={()=>dismiss(onApply)}>{count===undefined?"Confirmar":"Ver resultados ("+count+")"}</Button></div>}
  </div>
 </div>,document.body)
}
