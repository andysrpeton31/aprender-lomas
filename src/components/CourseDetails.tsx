import {useEffect,useId,useRef,useState} from "react";
import {iconMask} from "./UI";
import {courseFacts} from "../data/courseFacts";
import type {CourseDetail} from "../data/types";
import schedule from "../assets/ui-schedule.svg";
import {parseRequirements,type RequirementIcon} from "../data/requirements";
import wifi from "../assets/ui-wifi.svg";
import smartphone from "../assets/ui-smartphone.svg";
import videocam from "../assets/ui-videocam.svg";
import mail from "../assets/ui-mail.svg";
import school from "../assets/ui-school.svg";
import badge from "../assets/ui-badge.svg";
import person from "../assets/ui-person.svg";
import medical_services from "../assets/ui-medical_services.svg";
import computer from "../assets/ui-computer.svg";
import fact_check from "../assets/ui-fact_check.svg";
import description from "../assets/ui-description.svg";
import photo_camera from "../assets/ui-photo_camera.svg";
import vaccines from "../assets/ui-vaccines.svg";
const icons:Record<RequirementIcon,string>={wifi,smartphone,videocam,mail,school,badge,person,medical_services,computer,fact_check,description,photo_camera,vaccines};
export function CourseDescription({paragraphs}:{paragraphs:string[]}){
 const [expanded,setExpanded]=useState(false),[overflow,setOverflow]=useState(false),ref=useRef<HTMLParagraphElement>(null),id=useId();
 useEffect(()=>{if(expanded)return;const el=ref.current;if(!el)return;const measure=()=>setOverflow(el.scrollHeight>el.clientHeight+1);const observer=new ResizeObserver(measure);observer.observe(el);measure();document.fonts?.ready.then(measure);return()=>observer.disconnect()},[expanded,paragraphs]);
 return <section className="detail-section"><h2>Acerca del curso</h2><div id={id}>{expanded?<div className="description-full">{paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>:<p ref={ref} className="description-preview">{paragraphs.join(" ")}</p>}</div>{(overflow||expanded)&&<button type="button" className="description-toggle" aria-expanded={expanded} aria-controls={id} onClick={()=>setExpanded(v=>!v)}>{expanded?"Ver menos":"Ver más"}</button>}</section>
}
export function RequirementList({body}:{body:string}){
 const {intro,items}=parseRequirements(body);
 return <>{intro&&<p>{intro}</p>}<ul className="requirements-list">{items.map((item,i)=><li key={i}><span className="requirement-icon" aria-hidden="true" style={iconMask(icons[item.icon])}/><span>{item.text}{item.detail&&<small className="requirement-detail">{item.detail}</small>}</span></li>)}</ul></>
}

export function CourseFacts({detail}:{detail?:CourseDetail}){
 const facts=courseFacts(detail);
 return <section className="detail-section course-facts-section"><h2>Datos del curso</h2><dl className="course-facts">
 <div><span aria-hidden="true" className="fact-icon" style={iconMask(facts.modality==="Virtual"?videocam:facts.modality==="Híbrida"?computer:school)}/><div><dt>Modalidad</dt><dd>{facts.modality}</dd></div></div>
 <div><span aria-hidden="true" className="fact-icon" style={iconMask(schedule)}/><div><dt>Duración del estudio</dt><dd>{facts.hours!==null?facts.hours.toLocaleString("es-AR")+" horas":facts.durationStatus==="Por revisar"?facts.durationRaw:facts.durationStatus}</dd></div></div>
 </dl></section>
}
