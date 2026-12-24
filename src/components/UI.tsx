import type { ComponentProps, ReactNode } from "react";

import arrow_forward from "../assets/ui-arrow_forward.svg";
import chevron_right from "../assets/ui-chevron_right.svg";
import chevron_left from "../assets/ui-chevron_left.svg";
import expand_more from "../assets/ui-expand_more.svg";
import info from "../assets/ui-info.svg";
import close from "../assets/ui-close.svg";
import mail from "../assets/ui-mail.svg";
import search_off from "../assets/search-search_off.svg";
import call from "../assets/ui-call.svg";
import menu from "../assets/ui-menu.svg";
import language from "../assets/ui-language.svg";
import smartphone from "../assets/ui-smartphone.svg";
import payments from "../assets/ui-payments.svg";
import schedule from "../assets/ui-schedule.svg";
import location_on from "../assets/search-location_on.svg";
import account_balance from "../assets/ui-account_balance.svg";
const materialIcons:Record<string,string>={account_balance,payments,schedule,location_on,arrow_forward,chevron_right,chevron_left,expand_more,info,close,mail,search_off,call,menu,language,smartphone};
// A quoted CSS URL is essential: Vite inlines SVGs as data URLs containing whitespace.
export const iconMask=(src:string)=>({maskImage:`url(${JSON.stringify(src)})`});
export function Icon({name, className=""}:{name:string;className?:string}) {
  const src=materialIcons[name];
  return src?<span className={"material-symbols-outlined svg-icon "+className} data-icon={name} style={iconMask(src)} aria-hidden="true"/>:<span className={"material-symbols-outlined "+className} aria-hidden="true">{name}</span>;
}
export function Button({variant="primary",className="",children,...props}:ComponentProps<"button">&{variant?:"primary"|"tertiary"|"ghost";children:ReactNode}){
  return <button {...props} className={"button "+variant+" "+className}>{children}</button>;
}
export function Action({variant="primary",className="",children,...props}:ComponentProps<"a">&{variant?:"primary"|"tertiary"|"ghost";children:ReactNode}){
  return <a {...props} className={"button "+variant+" "+className}>{children}</a>;
}
export function Field({label,children}:{label:string;children:ReactNode}) {return <label className="field"><span>{label}</span>{children}</label>;}
