import illustrationMap from './institutionIllustrations.json';
// The key is a stable institution identifier, not its current catalogue order.
// These assets depict fictional buildings; they are not documentary evidence of the actual address.
const bySite:Record<string,string>=illustrationMap;
export function institutionIllustration(institutionUrl?:string){
 const key=institutionUrl?.split('/').filter(Boolean).at(-1);
 return (key&&bySite[key])||'sede-1-3.webp';
}
