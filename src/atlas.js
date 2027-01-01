import {borders} from './borders.js';
import {peoples} from './data.js';
const labels=[
 ['Egypt',28,26],['Sudan',29,17],['Saudi Arabia',44,23],['Iraq',43,33],['Syria',38.6,35.2],
 ['Türkiye',34,38.7],['Ethiopia',40,13.5],['Libya',23,26],['Jordan',36.9,30.7],
 ['Lebanon',35.9,34.2],['Israel',34.7,31],['West Bank',35.2,32.1],['Gaza',34.35,31.36],
 ['Cyprus',33.1,35],['Red Sea',38,21],['Mediterranean Sea',28,34.8]
];
const x=v=>(v-20)*90,y=v=>(41-v)*100;
export function mapSvg(p,zoom){
 const [lon,lat]=p.location;
 const w=2880/zoom,h=w*.86;
 const left=Math.max(0,Math.min(2880-w,x(lon)-w/2)),top=Math.max(0,Math.min(2900-h,y(lat)-h/2));
 const scale=w/420;
 const countries=borders.map(([name,d],i)=>'<path fill="'+['#eadfc6','#f8efd8','#ede8d6','#e6e4cc','#f6e5cc'][i%5]+'" fill-rule="evenodd" stroke="#847c6c" stroke-width="'+scale+'" d="'+d+'"><title>'+name+'</title></path>').join('');
 const names=labels.filter(([n])=>zoom>=5||!['West Bank','Gaza','Lebanon','Israel','Cyprus'].includes(n)).map(([n,a,b])=>
 '<text text-anchor="middle" x="'+x(a)+'" y="'+y(b)+'" font-size="'+(n.includes('Sea')?10:11)*scale+'" fill="#284947" stroke="#ffffffba" stroke-width="'+scale*2.5+'" paint-order="stroke">'+n+'</text>').join('');
 const pins=peoples.filter(q=>q.location).sort((a,b)=>Number(a===p)-Number(b===p)).map(q=>{
  const [a,b]=q.location,active=q===p;
  return '<g class="pin '+(active?'active':'')+'" tabindex="0" role="button" aria-label="'+q.name+'" data-action="map" data-id="'+q.id+'" transform="translate('+x(a)+' '+y(b)+') scale('+scale+')"><title>'+q.name+'</title><circle r="'+(active?7:4)+'"/></g>';
 }).join('');
 return '<svg class="map-svg" viewBox="'+[left,top,w,h].join(' ')+'" aria-label="Modern reference borders and approximate biblical locations"><rect width="2880" height="2900" fill="#a9d4d9"/>'+countries+names+pins+'</svg>';
}
