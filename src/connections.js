import {records} from './chronicle.js';

// Editorial links between an event and subjects, independent of map ownership.
// The first value is the existing atlas label, the second an optional local
// title for comparison. Neither implies equal borders or an identical dynasty.
export const subjects={
  'wessex':["Kingdom of Wessex","d_somerset"],
  'westfranks':["West Franks","k_france"],
  eastfranks:['East Franks','k_east_francia'],
  venice:['Republic of Venice','k_venice'],
  'aghlabid':["Aghlabid Dynasty","k_africa"],
  'aquitaine':["Duchy of Aquitaine","d_aquitaine"],
  'aragon':["Kingdom of Aragon","k_aragon"],
  'zirid':["Zirid Dynasty","k_africa"],
  'norway':["Old Kingdom of Norway","k_norway"],
  'edessans':["County of Edessa","d_edessa"],
  'portugal':["Kingdom of Portugal","k_portugal"],
  'normanEngland':["Norman England","k_england"],
  'siculo':["Kingdom of Sicily","k_sicily"],
  byzantium:['Byzantine Empire','e_byzantium'],
  rus:["Kievan Rus'",'d_kiev'],
  kyiv:['Principality of Kiev','d_kiev'],
  suzdal:['Principality of Rostov-Suzdal','d_opolye'],
  abbasid:['Abbasid Caliphate','d_sunni'],
  buyid:['Buyid Dynasty','d_baghdad'],
  fatimid:['Fatimid Caliphate','k_egypt'],
  seljuk:['Great Seljuk Empire','k_persia'],
  zengid:['Zengid Dynasty','d_aleppo','d_damascus'],
  jerusalem:['Kingdom of Jerusalem','k_jerusalem'],
  germany:['Kingdom of Germany','k_east_francia'],
  empire:['Holy Roman Empire','e_hre'],
  hungary:['Principality of Hungary','k_hungary'],
  papacy:['Papal States','k_papal_state'],
  italy:['Norman Italy','d_apulia','d_sicily'],
  sicily:['Emirate of Sicily','d_sicily'],
  england:['Kingdom of England','k_england'],
  normandy:['Duchy of Normandy','d_normandy'],
  danes:['Danelaw','d_york'],
  vikings:['Viking settlements'],
  cordoba:['Caliphate of Córdoba','k_andalusia'],
  emirate:['Emirate of Córdoba','d_cordoba'],
  castile:['Kingdom of Castile','k_castille'],
  toledo:['Taifa of Toledo','d_toledo'],
  valencia:['Taifa of Valencia','d_valencia'],
  almoravid:['Almoravid Dynasty','k_maghreb'],
  almohad:['Almohad Caliphate','k_maghreb'],
  france:['Kingdom of France','k_france']
};

// A person here is a subject or a participant, never an automatically
// inferred ruler. No event is generated from a title or a place name.
const references={
  'verdun-843':[[90104,90107]],
  'prum-855':[[144998,30228]],
  'metz-869':[[90104,144998],'westfranks'],
  'meerssen-870':[[90107,90104],'westfranks','eastfranks'],
  'ribemont-880':[[90154,90155,42019],'westfranks','eastfranks'],
  'harold-crowned':[[122,114],'england'],
  fulford:[[102531,5644,5660],'norway','england'],
  'pevensey-landing':[[140],'normandy','england'],
  'london-charter':[[140],'england'],
  'milan-consuls':[[],'empire'],
  'frederick-rome':[[212501,71809],'empire','papacy'],
  roncaglia:[[212501],'empire'],
  'venice-1177':[[212501,71810],'empire','papacy','venice'],
  'constance-1183':[[212501],'empire'],
  'venice-council':[[],'venice'],
  'edington':[[7627,168650],"wessex"],
  'paris':[[6448],"westfranks"],
  'cadaver':[[7845],"papacy"],
  'fatimid-rise':[[32900],"aghlabid"],
  'rollo':[[90111,242],"westfranks"],
  'robert':[[6442],"westfranks"],
  'toledo':[[3200]],
  'otto-aachen':[[1282],"germany"],
  'rus-941':[[1706,600],"rus","byzantium"],
  'pavia':[[1282,1159],"germany"],
  'crete':[[1712],"byzantium"],
  'almuizz':[[32903],"fatimid"],
  'paris-978':[[1286,90125],"westfranks","empire"],
  'barcelona':[[3206],"cordoba"],
  'capet':[[200],"westfranks"],
  'gniezno':[[1288,756],"empire"],
  'pavia-1004':[[1296],"empire"],
  'clontarf':[[900]],
  'ohrid':[[1716],"byzantium"],
  'conrad':[[1312,7934],"empire","papacy"],
  'caen':[[140,208],"normandy","france"],
  'hilal':[[20935],"zirid"],
  'isaac':[[1730,1732],"byzantium"],
  'stamford':[[122,102531,124],"england","norway"],
  'manzikert':[[3040,1734],"byzantium","seljuk"],
  'henry-ban':[[2010,1316],"papacy","empire"],
  'canossa-road':[[1316,2010,7757],"empire","papacy"],
  'sagrajas':[[32965,108500],"castile","almoravid"],
  'granada-1090':[[32965],"almoravid"],
  'clermont':[[2013],"papacy","france"],
  'acre':[[10073],"jerusalem"],
  'tinchebray':[[202992,142],"normanEngland"],
  'zaragoza':[[70232],"aragon"],
  'worms':[[7901,294],"papacy","empire"],
  'mosul':[[144029],"seljuk"],
  'bordeaux':[[205730,205500],"aquitaine","france"],
  'edessa':[[144029],"zengid","edessans"],
  'lisbon':[[209503],"portugal"],
  'barbarossa':[[212501],"empire"],
  'mahdia-1160':[[32978],"almohad","siculo"],
  'milan':[[212501],"empire"],
  'damascus-1174':[[226000],"zengid"],
  'legnano':[[212501],"empire"],
  basil:[[1700],'byzantium'],
  'bari-871':[[30228]],
  'oleh-kyiv':[[40606],'rus'],
  'samarra-892':[[],'abbasid'],
  'dublin-902':[[],'vikings'],
  'thessalonica-904':[[],'byzantium'],
  'rus-trade':[[],'rus','byzantium'],
  dyflin:[[],'vikings'],
  'york-athelstan':[[33350],'danes'],
  'cordoba-caliph':[[3200],'emirate'],
  'magdeburg-abbey':[[1282],'germany'],
  'buyid-baghdad':[[],'buyid','abbasid'],
  'constantine-vii':[[1708,1706],'byzantium'],
  'york-eric':[[102507],'danes','england'],
  lechfeld:[[1282],'germany','hungary'],
  'otto-rome':[[1282,7931],'empire','papacy'],
  'magdeburg-see':[[],'empire'],
  cairo:[[],'fatimid'],
  'antioch-969':[[1712],'byzantium'],
  'basil-ii':[[1716],'byzantium'],
  'kyiv-baptism':[[608],'rus'],
  'sophia-quake':[[],'byzantium'],
  tithes:[[608],'rus'],
  'sepulchre-1009':[[3092],'fatimid'],
  'cnut-london':[[101510],'england'],
  'basil-ii-end':[[1716],'byzantium'],
  taifas:[[],'cordoba'],
  'kyiv-yaroslav':[[612],'rus'],
  'zoe-theodora':[[1717,1719],'byzantium'],
  'rus-fleet':[[],'rus','byzantium'],
  'kyiv-caves':[[612],'rus'],
  humbert:[[],'papacy','byzantium'],
  'seljuk-baghdad':[[3038],'seljuk','buyid'],
  'abbey-dedication':[[114],'england'],
  hastings:[[140,122],'normandy','england'],
  coronation:[[140],'england','normandy'],
  'marrakesh-founded':[[],'almoravid'],
  'bari-1071':[[1128],'italy','byzantium'],
  'palermo-1072':[[1128,1132],'italy','sicily'],
  alexios:[[1742],'byzantium'],
  'toledo-1085':[[108500],'castile','toledo'],
  'el-cid':[[107590],'valencia'],
  'antioch-1098':[[1140,93118],'seljuk'],
  'first-crusade':[[10072,338],'jerusalem','fatimid'],
  'beirut-1110':[[10073],'jerusalem'],
  hospital:[[2014],'papacy','jerusalem'],
  lateran:[[294],'papacy'],
  'roger-ii':[[211502],'italy'],
  'lubeck-founded':[[],'empire'],
  'almohad-marrakesh':[[32978],'almohad','almoravid'],
  'seville-capital':[[],'almohad'],
  'damascus-1148':[[205500,7903,231067],'jerusalem','france'],
  'nur-al-din':[[144031],'zengid'],
  'augsburg-law':[[],'empire'],
  'cologne-relics':[[33165],'empire'],
  'kyiv-1169':[[222676],'kyiv','suzdal'],
  ayyubids:[[226000],'fatimid'],
  citadel:[[226000]],
  arles:[[212501],'empire']
};

export const connections=new Map();
export const byActor=new Map(),byRealm=new Map();
function index(map,key,e){
  if(!map.has(key))map.set(key,[]);
  map.get(key).push(e);
}
for(const e of records){
  if(!references[e.id])continue;
  const [ids,...realms]=references[e.id];
  const actors=ids.map(String);
  connections.set(e.id,{actors,realms});
  for(const id of actors)index(byActor,id,e);
  for(const key of realms)index(byRealm,key,e);
}

// Only offer the atlas year when that polity actually has a usable shape.
export function polityIndex(features){
  const byName=new Map(Object.entries(subjects).map(([key,[name]])=>[name,key]));
  const byId=new Map(),byKey=new Map();
  for(const f of features){
    const key=byName.get(f.name);
    if(!key||f.aggregate)continue;
    byId.set(f.properties.polity_id,key);
    if(!byKey.has(key))byKey.set(key,[]);
    byKey.get(key).push(f);
  }
  function at(key,year){
    return byKey.get(key)?.find(({properties:p})=>p.valid_from<=year&&year<=p.valid_to);
  }
  return {byId,byKey,at};
}
