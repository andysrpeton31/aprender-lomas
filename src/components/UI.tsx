import type { ComponentProps, ReactNode } from "react";

import {iconMask,type MaterialIconName} from "./materialIcons";
export function Icon({name,className=""}:{name:MaterialIconName;className?:string}){
 return <span className={"material-symbols-outlined svg-icon "+className} data-icon={name} style={iconMask(name)} aria-hidden="true"/>;
}
export function Button({variant="primary",className="",children,...props}:ComponentProps<"button">&{variant?:"primary"|"tertiary"|"ghost";children:ReactNode}){
  return <button {...props} className={"button "+variant+" "+className}>{children}</button>;
}
export function Action({variant="primary",className="",children,...props}:ComponentProps<"a">&{variant?:"primary"|"tertiary"|"ghost";children:ReactNode}){
  return <a {...props} className={"button "+variant+" "+className}>{children}</a>;
}
export function Field({label,children}:{label:string;children:ReactNode}) {return <label className="field"><span>{label}</span>{children}</label>;}
