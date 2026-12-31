import {rank} from './realms.js';
import {rulerIndex} from './rulers.js';
import {criteria} from './allegiance.js';

// Bind both the annual source identity and the local title. A house is a
// restriction on tenure, never a substitute for an actual upward link.
export const periods=new Map([
  ['First Bulgarian Empire',{title:'k_bulgaria',polity:'clio-874f52dc15ab14c6',houses:['8636','702']}],
  // The generic Persian throne can have a different political reach from
  // the annual Seljuk extent. Require a dated local path before the gap.
  ['Great Seljuk Empire',{title:'e_persia',polity:'clio-65ece79cb3f8d934',houses:['house_seljuk'],prior:true}],
  ['Kingdom of Sweden',{title:'k_sweden',polity:'clio-a8be4910b53925b8'}],
  ['Old Kingdom of Norway',{title:'k_norway',polity:'clio-1be9d41a8352a995'}]
]);

export const sparseReference=sample=>!sample||sample.total<criteria.counties||sample.holders<criteria.holders;

// Look at all active tenures intersecting the checked interval. A short
// personal union can begin and end between January snapshots.
export function periodBlock(db,rule,terms){
  const {byPerson}=rulerIndex(db);
  for(const term of terms){
    if(rule.houses&&!rule.houses.includes(db.people[term.id]?.house))
      return {reason:'periodHouse',stop:term};
    for(const other of byPerson.get(term.id)||[]){
      if(other.key===rule.title||rank(other.key)<rank(rule.title)||other.status!=='active')continue;
      const from=Math.max(term.from,other.from),to=Math.min(term.to,other.to);
      if(from<=to)return {reason:'periodPeer',failed:other.key,stop:{from,to}};
    }
  }
}
