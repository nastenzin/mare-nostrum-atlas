import {validDate,yearOf,titleState,previousDay,nextDay} from './realms.js';
import {eventDate,inCK} from './atlas-index.js';
import {MercatorProjector} from './projector.js';

// An editorial place key and a point in registered geometry answer different
// questions. Never silently move a point or pick an arbitrary overlapping county.
export function countyAt(db,place){
  const hits=db.features.filter(f=>MercatorProjector.pointInShape(...place.xy,f.geometry)).map(f=>f.id);
  const linked=Object.hasOwn(db.titles,place.county)?place.county:null;
  const status=!linked?'missing':!hits.length?'gap':hits.length>1?'multiple':
    hits[0]===linked?'inside':'adjacent';
  return {hits,linked,status};
}

export function comparisonYears(e){
  const years=[];
  for(let y=e.year-1;y<=(e.until??e.year)+1;y++)if(inCK(y))years.push(y);
  return years;
}

// Present the annual data as point observations, retaining holes, overlapping
// polities and the original geometry keys for the audit.
export function annualEvidence(e,history){
  return comparisonYears(e).map(year=>{
    const {ids}=history.spans.find(s=>s.from<=year&&s.to>=year);
    const shapes=history.rows.filter(({properties:p})=>p.valid_from<=year&&year<=p.valid_to).map(f=>f.id);
    return {year,ids,shapes};
  });
}

// A common holder can change a traced crown without any change to the
// local title. Include every title, even those outside the current path.
const indices=new WeakMap();
function changeDates(db){
  if(indices.has(db))return indices.get(db);
  const byYear=new Map();
  function add(d){
    if(!validDate(d))return;
    const year=yearOf(d);
    if(!byYear.has(year))byYear.set(year,new Set());
    byYear.get(year).add(d);
  }
  for(const title of Object.values(db.titles)){
    for(const [when,field,id] of title.events){
      if(field==='liege')add(when);
      if(field!=='holder')continue;
      add(when);
      const person=db.people[id];
      if(person){add(person.birth);add(person.death);}
    }
  }
  indices.set(db,byYear);
  return byYear;
}

function sample(state,key,date){
  const r=state.rows[key];
  const holder=r.status==='alive'?r.holder:null;
  const {root=null,path=[key]}=holder?state.chain(key):{};
  return {date,holder,liege:r.liege,root,ruler:root?state.rows[root].holder:null,
    status:r.status,path,record:r.holder||null,holderDate:r.holderDate,liegeDate:r.liegeDate};
}

// A lost or newly available trace is a coverage change, not a conquest.
// Only compare named holders on days when both are alive.
export function differences(a,b){
  if(!a)return [];
  const changes=[];
  if(a.holder!==b.holder)changes.push(a.holder&&b.holder?'holder':'life');
  if(a.liege!==b.liege)changes.push('liege');
  if(a.root!==b.root)changes.push(a.root&&b.root?'realm':'trace');
  else if(a.ruler!==b.ruler)changes.push('ruler');
  return changes;
}

export function eventTimeline(db,e,key){
  if(!Object.hasOwn(db.titles,key))return [];
  const dates=changeDates(db);
  const first=e.year*10000+101,last=(e.until??e.year)*10000+1231;
  const day=eventDate(e);
  const marks=new Set([previousDay(first),first,nextDay(last)]);
  if(day)for(const date of [previousDay(day),day,nextDay(day)])marks.add(date);
  const candidates=new Set(marks);
  for(let y=e.year;y<=yearOf(last);y++){
    for(const date of dates.get(y)??[])candidates.add(date);
    if(e.until){candidates.add(y*10000+101);marks.add(y*10000+101);}
  }
  const rows=[];
  for(const date of [...candidates].filter(validDate).sort((a,b)=>a-b)){
    const row=sample(titleState(db,date),key,date);
    row.changes=differences(rows.at(-1),row);
    if(marks.has(date)||row.changes.length)rows.push(row);
  }
  return rows;
}

// Use the already drawn state for an arbitrary date chosen in the date picker.
export function includeCursor(rows,frame,key){
  if(!rows.length||rows.some(r=>r.date===frame.date))return rows;
  const county=frame.counties.find(c=>c.k===key);
  if(!county)return rows;
  const row=sample({rows:frame.rows,chain:()=>county},key,frame.date);
  return [...rows,{...row,changes:[],cursor:true}].sort((a,b)=>a.date-b.date);
}

// Dated entries compare adjacent days. A year/range compares two endpoints.
// This detects net differences, not every movement within an interval.
export function comparisonDates(e){
  const day=eventDate(e);
  const to=day??(e.until??e.year)*10000+1231;
  const from=previousDay(day??e.year*10000+101);
  return {from:Math.max(8670101,from),to};
}

// One category per county, with the highest changed level taking priority.
// A switch in the display crown can also reflect a personal union.
export function mapChanges(db,e){
  const {from,to}=comparisonDates(e);
  const before=titleState(db,from),after=titleState(db,to);
  const changes=new Map(),counts={realm:0,ruler:0,holder:0,unchanged:0,unknown:0};
  for(const {id} of db.features){
    const a=before.chain(id).root,b=after.chain(id).root;
    if(!a||!b){counts.unknown++;continue;}
    const first=before.rows[a].holder,last=after.rows[b].holder;
    const oldOwner=before.rows[id].holder,newOwner=after.rows[id].holder;
    let diff;
    if(a!==b)diff={type:'realm',a,b};
    else if(first!==last)diff={type:'ruler',a:first,b:last};
    else if(oldOwner!==newOwner)diff={type:'holder',a:oldOwner,b:newOwner};
    else{counts.unchanged++;continue;}
    counts[diff.type]++;
    changes.set(id,diff);
  }
  return {from,to,changes,counts};
}
