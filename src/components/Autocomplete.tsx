import {useEffect,useId,useMemo,useRef,useState,type KeyboardEvent} from "react";
import {useDropdownGeometry} from "./useDropdownGeometry";
import {iconMask,type MaterialIconName} from "./materialIcons";
import {isSearchReady,suggest,type SearchEntry,type SearchKind} from "../data/search";
function SearchIcon({name}:{name:MaterialIconName}){return <span className="autocomplete-symbol svg-icon" data-icon={name} style={iconMask(name)} aria-hidden="true"/>;}

const kindInfo:Record<SearchKind,{label:string;icon:MaterialIconName}>={
 category:{label:"Categoría",icon:"category"},
 locality:{label:"Lugar · Localidad",icon:"location_on"},
 institution:{label:"Lugar · Institución",icon:"account_balance"},
 course:{label:"Curso",icon:"school"}
};
interface Props {
 value:string;onChange:(value:string)=>void;entries:SearchEntry[];
 onSelect?:(item:SearchEntry)=>void;onSubmit?:()=>void;
 hero?:boolean;hideEmpty?:boolean;label:string;placeholder:string;
}
export function Autocomplete({value,onChange,entries,onSelect,onSubmit,hero=false,hideEmpty=false,label,placeholder}:Props){
 const [open,setOpen]=useState(false),[active,setActive]=useState(-1);
 const root=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null);
 const id=useId();
 const results=useMemo(()=>suggest(value,entries),[value,entries]);
 const visible=open&&isSearchReady(value)&&(!hideEmpty||results.length>0);
 const panel=useRef<HTMLDivElement>(null);
 const geometry=useDropdownGeometry(root,panel,".autocomplete-option",visible,8,356,296);
 const close=()=>{setOpen(false);setActive(-1)};
 const select=(item:SearchEntry)=>{close();if(onSelect)onSelect(item);else location.hash=item.href};
 useEffect(()=>{
  const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))close()};
  document.addEventListener("pointerdown",outside);
  return()=>document.removeEventListener("pointerdown",outside);
 },[]);
 useEffect(()=>{
  if(visible&&active>=0){const option=document.getElementById(id+"-"+active),list=panel.current;if(option&&list){const r=option.getBoundingClientRect(),b=list.getBoundingClientRect();if(r.bottom>b.bottom)list.scrollTop+=r.bottom-b.bottom;else if(r.top<b.top)list.scrollTop+=r.top-b.top}}
 },[active,visible,id]);
 const keyboard=(event:KeyboardEvent<HTMLInputElement>)=>{
  if(event.nativeEvent.isComposing)return;
  if(event.key==="Escape"){if(visible){event.preventDefault();close()}return}
  
  if((event.key==="ArrowDown"||event.key==="ArrowUp")&&isSearchReady(value)&&results.length){
   event.preventDefault();setOpen(true);setActive(i=>event.key==="ArrowDown"?(i+1)%results.length:i<=0?results.length-1:i-1);return;
  }
  if(event.key==="Enter"){
   event.preventDefault();
   if(visible&&active>=0&&results[active])select(results[active]);else {close();onSubmit?.()}
  }
 };
 return <div ref={root} className={"autocomplete"+(hero?" autocomplete-hero":"")} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))close()}}>
  <div className={hero?"search-control hero-search":"search-control"}>
   <SearchIcon name="search"/>
   <input ref={input} type="search" role="combobox" aria-label={label} aria-autocomplete="list" aria-expanded={visible} aria-controls={visible?id:undefined} aria-activedescendant={visible&&active>=0?id+"-"+active:undefined} autoComplete="off" placeholder={placeholder} value={value}
    onFocus={()=>setOpen(true)} onClick={()=>setOpen(true)} onChange={e=>{onChange(e.target.value);setActive(-1);setOpen(true)}} onKeyDown={keyboard}/>
   {value&&<button className="autocomplete-clear" type="button" aria-label="Limpiar búsqueda" onClick={()=>{onChange("");setActive(-1);input.current?.focus()}}><SearchIcon name="close"/></button>}
  </div>
  {visible&&<div ref={panel} className={"autocomplete-panel viewport-dropdown"+(geometry.above?" opens-up":"")} style={{maxHeight:geometry.height}}>
   <div className="autocomplete-options" id={id} role="listbox" aria-label="Coincidencias de búsqueda">
    {results.map((item,i)=><button type="button" role="option" aria-selected={active===i} id={id+"-"+i} key={item.id} className={"autocomplete-option"+(active===i?" is-active":"")} tabIndex={-1} onPointerDown={e=>e.preventDefault()} onClick={()=>select(item)}>
     <span className={"autocomplete-icon kind-"+item.kind}><span className="autocomplete-kind-symbol" data-icon={kindInfo[item.kind].icon} style={iconMask(kindInfo[item.kind].icon)} aria-hidden="true"/></span>
     <span className="autocomplete-copy"><strong>{item.title}</strong><span>{kindInfo[item.kind].label}{item.subtitle&&<> · {item.subtitle}</>}</span></span>

    </button>)}
   </div>
   {!results.length&&<div className="autocomplete-empty" role="status"><SearchIcon name="search_off"/><span>No encontramos coincidencias. Probá con otra palabra.</span></div>}
  </div>}
  <span className="autocomplete-live" aria-live="polite">{visible?results.length?results.length+" sugerencias disponibles":"Sin sugerencias":""}</span>
 </div>;
}
