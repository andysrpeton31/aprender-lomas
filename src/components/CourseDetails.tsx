import {useEffect,useId,useRef,useState} from "react";
import {iconMask} from "./materialIcons";
import {courseFacts} from "../data/courseFacts";
import {courseClassification} from "../data/courseClassification";
import type {Course,CourseDetail} from "../data/types";
import {parseRequirements} from "../data/requirements";
export function CourseDescription({paragraphs}:{paragraphs:string[]}){
 const [expanded,setExpanded]=useState(false),[overflow,setOverflow]=useState(false),ref=useRef<HTMLParagraphElement>(null),id=useId();
 useEffect(()=>{if(expanded)return;const el=ref.current;if(!el)return;const measure=()=>setOverflow(el.scrollHeight>el.clientHeight+1);const observer=new ResizeObserver(measure);observer.observe(el);measure();document.fonts?.ready.then(measure);return()=>observer.disconnect()},[expanded,paragraphs]);
 return <section className="detail-section"><h2>Acerca del curso</h2><div id={id}>{expanded?<div className="description-full">{paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>:<p ref={ref} className="description-preview">{paragraphs.join(" ")}</p>}</div>{(overflow||expanded)&&<button type="button" className="description-toggle" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(v=>!v)}>{expanded?"Ver menos":"Ver más"}</button>}</section>
}
export function RequirementList({body}:{body:string}){
 const {intro,items}=parseRequirements(body);
 return <>{intro&&<p>{intro}</p>}<ul className="requirements-list">{items.map((item,i)=><li key={i}><span className="requirement-icon" aria-hidden="true" data-icon={item.icon} style={iconMask(item.icon)}/><span>{item.text}{item.detail&&<small className="requirement-detail">{item.detail}</small>}</span></li>)}</ul></>
}

export function CourseFacts({detail,course,year}:{detail?:CourseDetail;course:Course;year:number|null}){
 const facts=courseFacts(detail),{education,formation}=courseClassification(course);
 const values=[
  ...(education?[["Tipo de educación",education]]:[]),
  ...(formation?[["Tipo de formación",formation]]:[]),
  ["Año",year===null?"No informado":String(year)],
  ["Modalidad",facts.modality],
  ["Duración del estudio",facts.hours!==null?facts.hours.toLocaleString("es-AR")+" horas":facts.durationStatus==="Por revisar"?facts.durationRaw:facts.durationStatus],
 ];
 return <section className="detail-section course-facts-section"><h2>Datos del curso</h2><dl className="course-facts">
 {values.map(([label,value])=><div key={label}><div><dt>{label}</dt><dd>{value}</dd></div></div>)}
 </dl></section>
}
