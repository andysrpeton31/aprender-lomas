// Use only published coordinates or the actual displayed address.
export function googleMapsHref(address:string,location?:{lat:number;lng:number}){
 const query=location&&Number.isFinite(location.lat)&&Number.isFinite(location.lng)?location.lat+","+location.lng:address+", Buenos Aires, Argentina";
 return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(query);
}
