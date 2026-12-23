const asset=(name:string)=>import.meta.env.BASE_URL+"figma-b/"+name;
export {asset};
const parts=[
["29d8b48288913886.svg","0 74.95% 9.1% 24.27%"],["33161ce9b18c9662.svg","0 80.42% 0 0"],["e5bd7d38859ed663.svg","8.4% 90.24% 86.98% 6.06%"],["80cffe2b931fd613.svg","55.78% 87.93% 14.21% 1.68%"],["904d142199350cb6.svg","23.34% 0 9.12% 28.63%"],["1ce3b6957ec55b7d.svg","0 7.64% 84.18% 28.83%"],["b01e6a2fcaf35365.svg","9% 83.56% 85.35% 15.48%"],["6bfc7be0570290c0.svg","14.31% 81.95% 81.21% 16.73%"],["1bc783fe2c95f6dd.svg","6.77% 85.85% 87.09% 13.69%"],["4b46b3abf8dc2794.svg","9% 87.64% 85.35% 11.4%"],["668f10ccc1081e28.svg","14.3% 88.9% 81.21% 9.79%"]
];
export function Brand(){return <a className="brand" href="#/" aria-label="Aprender Lomas, inicio"><img src={asset("cf72ad9d58f45e43.png")} alt="Aprender Lomas"/></a>}
export function MunicipalMarks(){return <div className="municipal-marks"><div className="municipal-mark" role="img" aria-label="Municipio Lomas de Zamora · Gobierno de la Comunidad">{parts.map(([file,inset])=><span key={file} style={{inset}}><img alt="" src={asset(file)}/></span>)}</div><img className="community-mark" src={asset("f308620cd4e292d7.svg")} alt="Comunidad Lomas"/></div>}
