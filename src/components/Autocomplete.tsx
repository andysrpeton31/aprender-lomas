import {useEffect,useId,useMemo,useRef,useState,type KeyboardEvent} from "react";
import {Button} from "./UI";
import {isSearchReady,suggest,type SearchEntry,type SearchKind} from "../data/search";
import categoryIcon from "../assets/search-category.svg";
import locationonIcon from "../assets/search-location_on.svg";
import apartmentIcon from "../assets/ui-account_balance.svg";
import schoolIcon from "../assets/search-school.svg";
import searchIcon from "../assets/search-search.svg";
import searchoffIcon from "../assets/search-search_off.svg";
import closeIcon from "../assets/search-close.svg";
const icons:Record<string,string>={category:categoryIcon,location_on:locationonIcon,apartment:apartmentIcon,school:schoolIcon,search:searchIcon,search_off:searchoffIcon,close:closeIcon};
function SearchIcon({name}:{name:string}){return <img className="autocomplete-symbol" src={icons[name]} alt=""/>;}

const kindInfo:Record<SearchKind,{label:string;icon:string}>={
 category:{label:"Categoría",icon:"category"},
 locality:{label:"Lugar · Localidad",icon:"location_on"},
 institution:{label:"Lugar · Institución",icon:"apartment"},
 course:{label:"Curso",icon:"school"}
};
interface Props {
 value:string;onChange:(value:string)=>void;entries:SearchEntry[];
 onSelect?:(item:SearchEntry)=>void;onSubmit?:()=>void;
 hero?:boolean;label:string;placeholder:string;
}
export function Autocomplete({value,onChange,entries,onSelect,onSubmit,hero=false,label,placeholder}:Props){
 const [open,setOpen]=useState(false),[active,setActive]=useState(-1);
 const root=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null);
 const id=useId();
 const results=useMemo(()=>suggest(value,entries),[value,entries]);
 const visible=open&&isSearchReady(value);
 const close=()=>{setOpen(false);setActive(-1)};
 const select=(item:SearchEntry)=>{close();if(onSelect)onSelect(item);else location.hash=item.href};
 useEffect(()=>{
  const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))close()};
  document.addEventListener("pointerdown",outside);
  return()=>document.removeEventListener("pointerdown",outside);
 },[]);
 useEffect(()=>{
  if(visible&&active>=0)document.getElementById(id+"-"+active)?.scrollIntoView({block:"nearest",behavior:"instant"});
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
  <div className={hero?"hero-search":"search-control"}>
   {hero&&<SearchIcon name="search"/>}
   <input ref={input} type="search" role="combobox" aria-label={label} aria-autocomplete="list" aria-expanded={visible} aria-controls={visible?id:undefined} aria-activedescendant={visible&&active>=0?id+"-"+active:undefined} autoComplete="off" placeholder={placeholder} value={value}
    onFocus={()=>setOpen(true)} onClick={()=>setOpen(true)} onChange={e=>{onChange(e.target.value);setActive(-1);setOpen(true)}} onKeyDown={keyboard}/>
   {value&&<button className="autocomplete-clear" type="button" aria-label="Limpiar búsqueda" onClick={()=>{onChange("");setActive(-1);input.current?.focus()}}><SearchIcon name="close"/></button>}
   {hero&&<Button type="button" onClick={()=>{close();onSubmit?.()}}>Buscar</Button>}
  </div>
  {visible&&<div className="autocomplete-panel">
   <div className="autocomplete-options" id={id} role="listbox" aria-label="Coincidencias de búsqueda">
    {results.map((item,i)=><button type="button" role="option" aria-selected={active===i} id={id+"-"+i} key={item.id} className={"autocomplete-option"+(active===i?" is-active":"")} tabIndex={-1} onPointerDown={e=>e.preventDefault()} onClick={()=>select(item)}>
     <span className={"autocomplete-icon kind-"+item.kind}><span className="autocomplete-kind-symbol" style={{maskImage:`url(${icons[kindInfo[item.kind].icon]})`}} aria-hidden="true"/></span>
     <span className="autocomplete-copy"><strong>{item.title}</strong><span>{kindInfo[item.kind].label}{item.subtitle&&<> · {item.subtitle}</>}</span></span>

    </button>)}
   </div>
   {!results.length&&<div className="autocomplete-empty" role="status"><SearchIcon name="search_off"/><span>No encontramos coincidencias. Probá con otra palabra.</span></div>}
   {hero&&results.length>0&&<button type="button" className="autocomplete-all" onPointerDown={e=>e.preventDefault()} onClick={()=>{close();onSubmit?.()}}>Ver todos los resultados</button>}
  </div>}
  <span className="autocomplete-live" aria-live="polite">{visible?results.length?results.length+" sugerencias disponibles":"Sin sugerencias":""}</span>
 </div>;
}
