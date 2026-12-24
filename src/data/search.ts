// Búsqueda local: ignora tildes, admite prefijos y errores de escritura.
export const normalizeSearch=(text:string)=>text.toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
export const isSearchReady=(text:string)=>normalizeSearch(text).replace(/ /g,"").length>=3;
export type SearchKind="category"|"locality"|"institution"|"course";
export interface SearchEntry {id:string;kind:SearchKind;title:string;subtitle?:string;href:string;aliases?:string[]}
export interface SearchResult extends SearchEntry {score:number}
const priorities:Record<SearchKind,number>={category:0,locality:1,institution:2,course:3};

// Optimal string alignment: a consecutive transposition costs one edit.
function distance(a:string,b:string):number {
 const rows=Array.from({length:a.length+1},()=>Array<number>(b.length+1).fill(0));
 for(let i=0;i<=a.length;i++)rows[i][0]=i;
 for(let j=0;j<=b.length;j++)rows[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  rows[i][j]=Math.min(rows[i-1][j]+1,rows[i][j-1]+1,rows[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])rows[i][j]=Math.min(rows[i][j],rows[i-2][j-2]+1);
 }
 return rows[a.length][b.length];
}
function wordScore(query:string,word:string):number {
 if(query===word)return 0;
 if(word.startsWith(query))return 1;
 if(query.length>=4&&word.includes(query))return 2;
 if(query.length<3||/^\d+$/.test(query)||/^\d+$/.test(word))return Infinity;
 const tolerance=query.length>=6?2:1;
 let best=Infinity;
 // Compare with the whole word or a prefix, so a typo can occur while typing.
 for(let length=Math.max(2,query.length-tolerance);length<=Math.min(word.length,query.length+tolerance);length++){
  const edits=distance(query,word.slice(0,length));
  if(edits<=tolerance)best=Math.min(best,5+edits+Math.abs(length-query.length)*.2);
 }
 return best;
}
// Terms that describe the same educational trade, not fabricated courses.
const equivalents:Record<string,string>={peluqueria:"peluquero",peluqeria:"peluquero",peluquera:"peluquero",herrero:"herreria",herrera:"herreria",manicuria:"manicuria",manicura:"manicuria",maniculia:"manicuria"};
export const normalizeTerms=(value:string)=>normalizeSearch(value).split(" ").map(w=>equivalents[w]||w).join(" ");
export function searchScore(query:string,text:string):number {
 const q=normalizeTerms(query),t=normalizeTerms(text);
 if(!q||!t)return Infinity;
 if(t===q)return 0;
 if(t.startsWith(q))return .5;
 if(t.includes(" "+q)||q.length>=4&&t.includes(q))return 1;
 const words=t.split(" "),tokens=q.split(" ");
 let total=0;
 for(const token of tokens){
  const score=Math.min(...words.map(word=>wordScore(token,word)));
  if(!Number.isFinite(score))return Infinity;
  total+=score;
 }
 return 2+total/tokens.length;
}
export function suggest(query:string,entries:SearchEntry[],limit=8):SearchResult[]{
 if(!isSearchReady(query))return [];
 const ranked=entries.flatMap(entry=>{
  const score=Math.min(searchScore(query,entry.title),...(entry.aliases||[]).map(a=>searchScore(query,a)+.75));
  return Number.isFinite(score)?[{...entry,score}]:[];
 }).sort((a,b)=>a.score-b.score||priorities[a.kind]-priorities[b.kind]||a.title.localeCompare(b.title,"es")||a.id.localeCompare(b.id));
 const hasDirect=ranked.some(r=>r.score<3);
 return (normalizeSearch(query).length<=5&&hasDirect?ranked.filter(r=>r.score<5):ranked).slice(0,limit);
}
