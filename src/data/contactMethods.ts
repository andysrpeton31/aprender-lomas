import type {Contact} from "./types.ts";
export type PhoneMethod={display:string;tel:string;mobile:boolean;whatsapp?:string};
// A mobile number is not evidence of a WhatsApp account. Only expose chat
// when the source explicitly provides a WhatsApp label, text, or URL.
export function phoneMethods(contact:Contact):PhoneMethod[]{
 const explicitLabel=/whatsapp/i.test(contact.label);
 const explicitUrl=/wa\.me\/|api\.whatsapp\.com\/|whatsapp:\/\//i.test(contact.url||"");
 const values=contact.value.split(/\s*(?:\/|;|\n)\s*/);
 return values.flatMap((value)=>{
  const display=value.trim().replace(/\s*\(?whatsapp\)?\s*/ig,"").trim();
  let digits=display.replace(/\D/g,"");
  if(!digits)return [];
  let mobile=/celular|m[oó]vil/i.test(contact.label);
  if(digits.length>=12&&digits.startsWith("54"))digits=digits.slice(2);
  if(digits.length===11&&digits.startsWith("9")){mobile=true;digits=digits.slice(1)}
  if(digits.length===12&&digits.startsWith("1115")){mobile=true;digits="11"+digits.slice(4)}
  if(digits.length===10&&digits.startsWith("15")){mobile=true;digits="11"+digits.slice(2)}
  if(digits.length===11&&digits.startsWith("0"))digits=digits.slice(1);
  if(digits.length!==10)return [];
  const explicit=explicitLabel||/whatsapp/i.test(value)||(explicitUrl&&values.length===1);
  if(explicit)mobile=true;
  const tel="+54"+(mobile?"9":"")+digits;
  const publicDisplay=mobile&&/^15\s/.test(display)?"11 "+display:display;
  return [{display:publicDisplay,tel,mobile,...(explicit?{whatsapp:"https://wa.me/"+tel.slice(1)}:{})}];
 });
}
