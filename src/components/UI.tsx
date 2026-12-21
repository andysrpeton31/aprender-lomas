import type { ComponentProps, ReactNode } from "react";

export function Icon({name, className=""}:{name:string;className?:string}) {
  return <span className={"material-symbols-outlined "+className} aria-hidden="true">{name}</span>;
}
export function Button({variant="primary",className="",children,...props}:ComponentProps<"button">&{variant?:"primary"|"tertiary"|"ghost";children:ReactNode}){
  return <button {...props} className={"button "+variant+" "+className}>{children}</button>;
}
export function Action({variant="primary",className="",children,...props}:ComponentProps<"a">&{variant?:"primary"|"tertiary"|"ghost";children:ReactNode}){
  return <a {...props} className={"button "+variant+" "+className}>{children}</a>;
}
export function Field({label,children}:{label:string;children:ReactNode}) {return <label className="field"><span>{label}</span>{children}</label>;}
export function SearchField({value,onChange}:{value:string;onChange:(v:string)=>void}) {
  return <div className="search-control"><Icon name="search"/><input value={value} onChange={e=>onChange(e.target.value)} type="search" placeholder="Ej. cocina, informática" aria-label="Buscar por curso o tema"/>{value&&<button type="button" className="clear" aria-label="Limpiar búsqueda" onClick={()=>onChange("")}><Icon name="close"/></button>}</div>;
}
