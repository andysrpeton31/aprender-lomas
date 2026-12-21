export interface Course {id:string;name:string;institution:string;category:string;type:string;url:string}
export interface Category {name:string;url:string;image:string}
export interface Institution {name:string;url:string}
export interface Location {name:string;info:string;lat:number;lng:number;url?:string;locality?:string;address?:string;site?:string}
export interface Catalogue {source:string;declared:{courses:number;institutions:number};categories:Category[];courses:Course[];institutions:Institution[];localities:string[];locations:Location[];featured:string[]}
