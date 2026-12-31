import {rank,starts} from './realms.js';

// Only consider a different county whose original path really crosses to
// another ruler. A shared holder is a lead, never a new liege assignment.
function externalPath({path,root},rows,id){
  if(path.at(-1)!==root||new Set(path).size!==path.length||rows[root]?.holder===id)return false;
  for(const [i,key] of path.entries()){
    const r=rows[key];
    if(r?.status!=='alive')return false;
    if(!i)continue;
    const prev=rows[path[i-1]];
    if(prev.holder===r.holder)continue;
    if(prev.liege!==key||rank(key)<=rank(path[i-1])||r.holder===id)return false;
  }
  return true;
}

export function bookmarkReview({date,rows,counties}){
  if(!starts.includes(date))return null;
  const peers=new Map();
  for(const c of counties){
    if(c.r.status!=='alive')continue;
    if(!peers.has(c.r.holder))peers.set(c.r.holder,[]);
    peers.get(c.r.holder).push(c);
  }
  return c=>{
    if(c.root)return {kind:'traced',key:c.root};
    const unknown={kind:'unknown',cause:'unsupported',links:[]};
    const last=c.path.at(-2),gap=c.path.at(-1),a=rows[last],b=rows[gap];
    if(c.issue!=='broken'||c.r.status!=='alive'||a?.status!=='alive'||a.liege!==gap||
      b?.status!=='empty'||rank(last)>=rank(gap)||!a.liegeDate||a.liegeDate>date||
      new Set(c.path).size!==c.path.length)return unknown;
    const cause=b.holder===null&&!b.holderDate?'unrecorded':
      b.holder===''&&b.holderDate&&b.holderDate<=date?
        (b.holderDate>a.liegeDate?'cleared':'referenced'):'unsupported';
    if(cause==='unsupported')return unknown;
    const siblings=peers.get(a.holder)||[];
    const traced=siblings.filter(x=>x.root);
    const roots=new Set(traced.map(x=>x.root));
    // An incomplete path may still lead to a different living ruler. It
    // can veto an estimate, even though it cannot support a new realm.
    const local=traced.length?siblings.filter(x=>!x.root&&x!==c&&x.path.some(k=>
      rows[k]?.status==='alive'&&rows[k].holder!==a.holder)):[];
    const conflict=roots.size>1||local.length>0;
    const info={last,gap,cause,links:[...traced,...local],conflict};
    if(traced.length){
      const key=traced[0].root;
      if(!conflict&&rank(key)>rank(last)&&traced.every(x=>externalPath(x,rows,a.holder)))
        return {...info,kind:'parallel',key};
    }else if(cause==='cleared'&&rank(last)>=2){
      // Stop at the last living title. Vacancy is not evidence of independence.
      return {...info,kind:'partial',key:last};
    }
    return {...info,kind:'unknown'};
  };
}
