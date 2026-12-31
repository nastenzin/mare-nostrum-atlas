// This layer reads the completed CK3 paths. No guess or map polygon ever
// becomes a holder, a liege, or an input to another county's inference.
export const criteria={counties:5,holders:3,share:.9};

function consensus(anchors,excluded){
  const byRealm=new Map(),owners=new Map();
  let total=0;
  for(const a of anchors){
    if(a.r.holder===excluded)continue;
    total++;
    byRealm.set(a.root,(byRealm.get(a.root)||0)+1);
    if(!owners.has(a.r.holder))owners.set(a.r.holder,a.root);
    else if(owners.get(a.r.holder)!==a.root)owners.set(a.r.holder,null);
  }
  const holders=owners.size;
  if(!total)return null;
  const [leader,votes]=[...byRealm].sort((a,b)=>b[1]-a[1])[0];
  const supporting=[...owners.values()].filter(root=>root===leader).length;
  const pass=votes>=criteria.counties&&supporting>=criteria.holders&&
    votes/total>=criteria.share&&supporting/holders>=criteria.share;
  // A plurality can block an extension, but never count as a positive
  // signal for the review layer unless both thresholds were met.
  return {total,holders,votes,supporting,leader,root:pass?leader:null};
}

export function reviewCounty(c,sample,bookmark){
  if(c.root)return {status:'traced',root:c.root};
  if(bookmark)return {status:'unknown'};
  const family=c.familyRealm,liege=c.indirect||c.bridge?.root;
  const spatial=sample?.root;
  // A lone-child lead can raise a warning, but cannot supply a positive vote.
  const signals=[family,liege,spatial].filter(Boolean);
  const votes=signals.length-Number(!!family&&c.possible?.grade!=='B');
  if(c.conflict||new Set(signals).size>1)return {status:'disputed',sample};
  if(votes>=2)return {status:'aligned',root:signals[0],sample};
  return {status:signals.length?'limited':'unknown',sample};
}

export function reviewAll(counties,bookmark){
  const groups=new Map();
  for(const c of counties){
    if(!c.root||!c.history?.strong)continue;
    const key=c.history.best.id;
    if(!groups.has(key))groups.set(key,{anchors:[],cache:new Map()});
    groups.get(key).anchors.push(c);
  }
  for(const c of counties){
    let sample=null;
    const group=!bookmark&&!c.root&&c.history?.strong&&groups.get(c.history.best.id);
    if(group){
      // Exclude the candidate's own counties from the spatial comparison.
      const excluded=c.possible?.id||(c.r.status==='alive'?c.r.holder:null);
      if(!group.cache.has(excluded))group.cache.set(excluded,consensus(group.anchors,excluded));
      sample=group.cache.get(excluded);
    }
    c.review=reviewCounty(c,sample,bookmark);
  }
}
