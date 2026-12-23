import {useEffect,useId,useRef,useState,type CSSProperties,type ReactNode,type PointerEvent as ReactPointerEvent} from "react";
import {createPortal} from "react-dom";
import {Button} from "./UI";
import {normalizeSearch} from "../data/search";
import chevron from "../assets/ui-expand_more.svg";
import closeIcon from "../assets/ui-close.svg";
import tuneIcon from "../assets/ui-tune.svg";
import checkedBox from "../assets/ui-check_box.svg";
import emptyBox from "../assets/ui-check_box_outline_blank.svg";
import checkedRadio from "../assets/ui-radio_button_checked.svg";
import emptyRadio from "../assets/ui-radio_button_unchecked.svg";
const ChoiceMark=({multi,checked}:{multi:boolean;checked:boolean})=><span aria-hidden="true" className={"choice-mark"+(checked?" checked":"")} style={{maskImage:`url(${multi?(checked?checkedBox:emptyBox):(checked?checkedRadio:emptyRadio)})`}}/>;
export const FilterIcon=({name}:{name:"close"|"tune"|"chevron"})=><span className="filter-symbol" aria-hidden="true" style={{maskImage:`url(${name==="close"?closeIcon:name==="tune"?tuneIcon:chevron})`}}/>;
export function useCompactFilters(){
 const [compact,setCompact]=useState(()=>matchMedia("(max-width:850px)").matches);
 useEffect(()=>{const mq=matchMedia("(max-width:850px)");const update=()=>setCompact(mq.matches);mq.addEventListener("change",update);update();return()=>mq.removeEventListener("change",update)},[]);
 return compact;
}
type ChoicesProps={label:string;options:string[];values:string[];onChange:(v:string[])=>void;placeholder:string;multi?:boolean};
function ChoiceList({label,options,values,onChange,placeholder,multi=false,onDone}:{onDone?:()=>void}&ChoicesProps){
 const id=useId(),[query,setQuery]=useState("");
 const shown=options.filter(o=>normalizeSearch(o).includes(normalizeSearch(query)));
 const choose=(option:string)=>{onChange(multi?(values.includes(option)?values.filter(v=>v!==option):[...values,option]):option?[option]:[]);if(!multi)onDone?.()};
 return <div className="filter-choices">
  {options.length>9&&<input type="search" className="filter-option-search" aria-label={"Buscar opciones de "+label} placeholder="Buscar opción" value={query} onChange={e=>setQuery(e.target.value)}/>}
  <div className="choice-options" role="group" aria-label={"Opciones de "+label}>
   {!multi&&<label className="choice-option"><span>{placeholder}</span><input type="radio" name={id} checked={!values.length} onChange={()=>choose("")}/><ChoiceMark multi={false} checked={!values.length}/></label>}
   {shown.map(option=><label className="choice-option" key={option}><span>{option}</span><input type={multi?"checkbox":"radio"} name={multi?undefined:id} checked={values.includes(option)} onChange={()=>choose(option)}/><ChoiceMark multi={multi} checked={values.includes(option)}/></label>)}
   {!shown.length&&<p className="choice-empty">No encontramos opciones.</p>}
  </div>
 </div>
}
export function FilterDropdown(props:ChoicesProps&{inline?:boolean}){
 const {label,values,placeholder,inline=false,multi=false}=props,[open,setOpen]=useState(false);
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),id=useId();
 useEffect(()=>{if(!open||inline)return;const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};const key=(e:KeyboardEvent)=>{if(e.key==="Escape"&&root.current?.contains(document.activeElement)){e.stopPropagation();setOpen(false);trigger.current?.focus()}};document.addEventListener("pointerdown",outside);document.addEventListener("keydown",key);return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key)}},[open,inline]);
 return <div className={"filter-control"+(inline?" inline":"")} ref={root} onBlur={e=>{if(!inline&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
  {inline?<><button type="button" className={"filter-trigger"+(values.length?" has-value":"")+(open?" is-open":"")} aria-expanded={open} aria-label={label} onClick={()=>setOpen(v=>!v)}><span>{label}{values.length?" ("+values.length+")":""}</span><FilterIcon name="chevron"/></button>{open&&<ChoiceList {...props}/>}</>:<>
   <span className="filter-label" id={id}>{label}</span>
   <button ref={trigger} type="button" className={"filter-trigger"+(values.length?" has-value":"")+(open?" is-open":"")} aria-labelledby={id} aria-expanded={open} aria-controls={open?id+"-options":undefined} onClick={()=>setOpen(v=>!v)}>
    <span>{values.length?(multi&&values.length>1?values.length+" seleccionadas":values[0]):placeholder}</span><FilterIcon name="chevron"/>
   </button>
   {open&&<div className="filter-menu" id={id+"-options"}><ChoiceList {...props} onDone={()=>{setOpen(false);trigger.current?.focus()}}/>{multi&&<div className="filter-menu-actions"><button type="button" onClick={()=>props.onChange([])}>Limpiar</button><button type="button" onClick={()=>{setOpen(false);trigger.current?.focus()}}>Listo</button></div>}</div>}
  </>}
 </div>
}
export function FilterSheet({children,onClose,onApply,onClear,count}:{children:ReactNode;onClose:()=>void;onApply:()=>void;onClear:()=>void;count:number}){
 const sheet=useRef<HTMLDivElement>(null),grab=useRef<HTMLButtonElement>(null),gesture=useRef<{y:number;id:number;height:number;time:number}|null>(null),id=useId();
 const [motion,setMotion]=useState({offset:0,stretch:0,drag:false});
 const closeRef=useRef(onClose);closeRef.current=onClose;
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow;document.body.style.overflow="hidden";grab.current?.focus({preventScroll:true});const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){e.preventDefault();closeRef.current();return}if(e.key==="Tab"){const nodes=[...sheet.current?.querySelectorAll<HTMLElement>("button:not([disabled]),input:not([disabled])")||[]];const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};document.addEventListener("keydown",key);return()=>{document.body.style.overflow=overflow;document.removeEventListener("keydown",key);previous?.focus({preventScroll:true})}},[]);
 const start=(e:ReactPointerEvent<HTMLButtonElement>)=>{if(e.button!==0&&e.pointerType==="mouse")return;gesture.current={y:e.clientY,id:e.pointerId,height:sheet.current?.offsetHeight||500,time:performance.now()};e.currentTarget.setPointerCapture(e.pointerId);setMotion({offset:0,stretch:0,drag:true});e.preventDefault()};
 const move=(e:ReactPointerEvent<HTMLButtonElement>)=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dy=e.clientY-g.y;setMotion({offset:Math.max(0,dy),stretch:dy<0?Math.min(40,-dy*.3):0,drag:true});e.preventDefault()};
 const end=(e:ReactPointerEvent<HTMLButtonElement>,cancel=false)=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);const dy=e.clientY-g.y;if(!cancel&&(dy>Math.min(160,g.height*.24)||dy>60&&dy/Math.max(1,performance.now()-g.time)>.7))onClose();else setMotion({offset:0,stretch:0,drag:false});e.preventDefault()};
 return createPortal(<div className="filter-sheet-layer">
  <button type="button" className="filter-scrim" tabIndex={-1} aria-label="Cerrar filtros" onClick={onClose} style={{opacity:.44*Math.max(0,1-motion.offset/600)}}/>
  <div ref={sheet} role="dialog" aria-modal="true" aria-labelledby={id} className={"filter-sheet"+(motion.drag?" dragging":"")} style={{"--sheet-offset":motion.offset+"px","--sheet-stretch":motion.stretch+"px"} as CSSProperties}>
   <button ref={grab} type="button" className="sheet-grab" aria-label="Deslizá hacia abajo para cerrar" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>end(e,true)} onClick={e=>{if(e.detail===0)onClose()}}><span/></button>
   <div className="filter-sheet-heading"><h2 id={id}>Filtrar cursos</h2><button type="button" className="filter-close" aria-label="Cerrar" onClick={onClose}><FilterIcon name="close"/></button></div>
   <div className="filter-sheet-content">{children}</div>
   <div className="filter-sheet-footer"><Button variant="tertiary" onClick={onClear}>Limpiar</Button><Button onClick={onApply}>Ver resultados ({count})</Button></div>
  </div>
 </div>,document.body)
}
