// Use final holders on each date. A transient assignment on the same day
// cannot corroborate inheritance, and the title under review cannot vote for itself.
export function life(p,date){
  if(!p)return 'missing';
  if(p.birth>date)return 'unborn';
  if(p.death&&p.death<=date)return 'dead';
  return p.birth&&p.death?'alive':'undated';
}

export function deathTransfers(titles,people,date){
  const byParent=new Map();
  for(const [title,record] of Object.entries(titles)){
    let prior,day,holder;
    function finish(){
      if(!prior||!holder||holder==='0'||holder===prior)return;
      const parent=people[prior];
      if(parent?.death!==day||!parent.birth||parent.birth>=day)return;
      if(!byParent.has(prior))byParent.set(prior,[]);
      byParent.get(prior).push({title,id:holder,day});
    }
    for(const [at,field,id] of record.events){
      if(at>date)break;
      if(field!=='holder')continue;
      if(at!==day){
        finish();
        prior=holder;
        day=at;
      }
      holder=id;
    }
    finish();
  }
  return byParent;
}

export function candidate(k,row,people,date,transfers){
  if(row.status!=='dead')return null;
  const parent=people[row.holder],death=parent?.death;
  if(!death||death<row.holderDate||death>date)return null;
  const children=new Set((parent.children||[]).filter(id=>life(people[id],death)==='alive'));
  if(!children.size)return null;
  const heirs=new Map();
  for(const tr of transfers.get(row.holder)||[]){
    if(tr.title!==k&&tr.day===death&&children.has(tr.id))heirs.set(tr.id,tr.title);
  }
  // Evaluate the split on the parent's death date, before filtering for
  // survival today. A sibling's later death cannot retroactively resolve it.
  if(heirs.size>1||(!heirs.size&&children.size>1))return null;
  const id=(heirs.size?heirs:children).keys().next().value;
  if(life(people[id],date)!=='alive')return null;
  const other=heirs.get(id);
  const result={id,other,grade:other?'B':'C'};
  if(children.size>1)result.childCount=children.size;
  return result;
}
