import type {Course,Institution} from "./data/types";
export const home="#/";
export const catalog=(filters:Record<string,string>={})=>"#/cursos"+(Object.values(filters).some(Boolean)?"?"+new URLSearchParams(Object.entries(filters).filter(([,v])=>v)).toString():"");
export const courseRoute=(c:Course)=>"#/cursos/"+encodeURIComponent(c.id);
export const institutionRoute=(i:Institution|string)=>"#/instituciones/"+encodeURIComponent((typeof i==="string"?i:i.url).split("/").at(-1)!);
export const fromSource=(url:string)=>url.includes("/courses/academies/")?institutionRoute(url):url.includes("/courses/categories/courses/")?"#/cursos/"+encodeURIComponent(url.split("/").at(-1)!):url;
export const norm=(s:string)=>s.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
