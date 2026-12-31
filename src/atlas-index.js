import {MIN,MAX} from './time.js';
import {MercatorProjector} from './projector.js';
import {places,placeNotes,records,coversYear} from './chronicle.js';
import {topics} from './topics.js';

// Navigation groups follow geography, never a claim about a historical border.
export const regions={
  atlantic:['不列颠与爱尔兰','Britain & Ireland',['battle','dublin','london','york','edington','stamford','pevensey']],
  france:['法兰西地区','France',['arles','orleans','paris','reims','rouen','caen','noyon','clermont','tinchebray','bordeaux','verdun','metz','ribemont']],
  iberia:['伊比利亚','Iberia',['cordoba','granada','lisbon','seville','toledo','valencia','barcelona','badajoz','zaragoza']],
  central:['中欧、低地与东欧','Central Europe, Low Countries & East',['augsburg','cologne','kyiv','lubeck','magdeburg','vienna','gniezno','aachen','worms','meerssen','prum','konstanz']],
  italy:['意大利与西西里','Italy & Sicily',['bari','palermo','ravenna','rome','pavia','milan','legnano','canossa','piacenza','venice']],
  aegean:['爱琴海与海峡','Aegean & Straits',['athens','istanbul','thessaloniki','heraklion','ohrid']],
  asia:['西亚','Western Asia',['antioch','baghdad','beirut','damascus','jerusalem','samarra','malazgirt','acre','mosul','urfa']],
  africa:['北非','North Africa',['alexandria','cairo','fez','marrakesh','kairouan','mahdia']]
};
export const periods=[[MIN,599],[600,866],[867,1065],[1066,1178],[1179,1499],[1500,MAX]];
export function catalogue(period,region,topic){
  const [from,to]=period??[MIN,MAX];
  return records.filter(e=>e.year<=to&&(e.until??e.year)>=from
    &&(!region||regions[region][2].includes(e.place))
    &&(!topic||topics[topic].ids.has(e.id)));
}
export function adjacent(y,ck){
  const years=records.map(e=>e.year).filter(n=>!ck||inCK(n));
  return [years.findLast(n=>n<y),years.find(n=>n>y)];
}

// Sweep only the boundaries that actually touch this point. Preserve all simultaneous
// names, including gaps. Adjacent geometries of the same polity form one interval.
export function historyAt(features,xy){
  const rows=features.filter(f=>!f.aggregate && MercatorProjector.pointInShape(...xy,f.geometry));
  const cuts=new Set([MIN,MAX+1]);
  for(const {properties:p} of rows){
    cuts.add(p.valid_from); cuts.add(p.valid_to+1);
  }
  const years=[...cuts].sort((a,b)=>a-b), spans=[];
  for(let i=0;i<years.length-1;i++){
    const from=years[i],to=years[i+1]-1;
    const ids=[...new Set(rows.filter(({properties:p})=>p.valid_from<=from&&from<=p.valid_to)
      .map(f=>f.properties.polity_id))].sort();
    const last=spans.at(-1);
    if(last&&ids.length===last.ids.length&&ids.every((id,j)=>last.ids[j]===id))last.to=to;
    else spans.push({from,to,ids});
  }
  return {spans,rows};
}
export const fold=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s·'’.‐-]/g,'');
export function score(words,q){
  let best=0;
  for(const word of words){
    const s=fold(word);
    if(s===q)return 4;
    best=Math.max(best,s.startsWith(q)?3:s.includes(q)?2:0);
  }
  return best;
}
export function nearest(rows,y){
  const distance=f=>Math.max(0,f.properties.valid_from-y,y-f.properties.valid_to);
  return rows.reduce((best,f)=>distance(f)<distance(best)?f:best);
}
export function civilQuery(input){
  const s=input.normalize('NFKC').replace(/\s/g,'').toUpperCase();
  const bc=s.match(/^(?:公元)?前(\d{1,4})年?$/)||s.match(/^(\d{1,4})BCE?$/);
  const ce=s.match(/^(?:公元|AD)?(\d{1,4})(?:年|CE|AD)?$/);
  const n=Number((bc||ce)?.[1]);
  if(!n)return null;
  const y=bc?1-n:n;
  return y>=MIN&&y<=MAX?y:null;
}
function mentions(text,q){
  // Avoid matching "Paris" to "parishes" in narrative text.
  if(/^[a-z]+$/.test(q)){
    return text.some(s=>s.toLowerCase().split(/[^a-z]+/).includes(q)||q.length>5&&fold(s).includes(q));
  }
  return score(text,q)>0;
}
export function buildIndex(features){
  const groups=new Map();
  for(const f of features){
    if(f.aggregate)continue;
    const id=f.properties.polity_id;
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(f);
  }
  const placeWords=p=>[...p.name,...p.aliases];
  return (input,year)=>{
    const q=fold(input);
    if(!q)return [];
    const y=civilQuery(input);
    const out=y===null?[]:[{type:'year',year:y,rank:5}];
    for(const [id,p] of Object.entries(places)){
      const rank=score(placeWords(p),q)||(score(placeNotes[id]?.slice(1)||[],q)?2:0);
      if(rank)out.push({type:'place',rank,id,p});
    }
    for(const e of records){
      const rank=y!==null&&coversYear(e,y)?4:score(e.aliases?[...e.title,...e.aliases]:e.title,q)
        || (mentions(e.text,q)||score(placeWords(places[e.place]),q)?1:0);
      if(rank)out.push({type:'event',rank,e});
    }
    for(const rows of groups.values()){
      const {name,zh}=rows[0];
      const rank=score([name,zh],q);
      if(rank){
        const f=nearest(rows,year),p=f.properties;
        out.push({type:'polity',rank,f,year:Math.max(p.valid_from,Math.min(p.valid_to,year))});
      }
    }
    return out;
  };
}
export function nearby(year,limit=5){
  const before=records.filter(e=>(e.until??e.year)<year),after=records.filter(e=>e.year>year);
  const n=Math.min(before.length,Math.max(Math.floor(limit/2),limit-after.length));
  return [...before.slice(before.length-n),...after.slice(0,limit-n)];
}
export const inCK=y=>y>=867&&y<=1178;
export function eventDate(e){
  return inCK(e.year)&&e.md?e.year*10000+e.md:null;
}
