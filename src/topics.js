import {civic} from './chronicle.js';

// An event may belong to several topics. These groupings are for browsing,
// independent of which borders the two maps display in a given year.
export const topics={
  war:{name:['战争与围城','War & sieges'],ids:new Set([
    'acropolis','temple','siege-626','palermo-831','jorvik','bari-871','edington','paris',
    'dublin-902','thessalonica-904','toledo','rus-941','lechfeld','crete','antioch-969',
    'paris-978','barcelona','clontarf','cnut-london','ohrid','rus-fleet','caen','seljuk-baghdad',
    'hilal','stamford','hastings','bari-1071','manzikert','palermo-1072','toledo-1085','sagrajas',
    'el-cid','clermont','antioch-1098','first-crusade','acre','tinchebray','beirut-1110',
    'zaragoza','edessa','almohad-marrakesh','lisbon','damascus-1148','mahdia-1160','milan',
    'kyiv-1169','legnano','thessaloniki-1185','saladin','latin-empire','valencia-1238','kyiv-1240',
    'seville-1248','baghdad-1258','restoration','antioch-1268','orleans-relief','constantinople',
    'granada','bastille','rome-1870','fulford','pevensey-landing'
  ])},
  rule:{name:['王朝与政权更替','Dynasties & succession'],ids:new Set([
    'cleisthenes','caesar','augustus','constantine-york','succession','theodoric-ravenna',
    'umayyad-damascus','cordoba-emirate','charlemagne','bari-emirate','jorvik','basil','oleh-kyiv',
    'fatimid-rise','robert','cordoba-caliph','otto-aachen','buyid-baghdad','constantine-vii',
    'pavia','york-eric','otto-rome','basil-ii','capet','pavia-1004','ohrid','basil-ii-end',
    'conrad','taifas','kyiv-yaroslav','zoe-theodora','seljuk-baghdad','isaac','hastings',
    'coronation','alexios','granada-1090','el-cid','tinchebray','mosul','roger-ii','bordeaux',
    'barbarossa','nur-al-din','ayyubids','damascus-1174','arles','latin-empire','restoration',
    'reims-charles','bastille','rome-1870','verdun-843','prum-855','metz-869','harold-crowned','frederick-rome','roncaglia'
  ])},
  land:{name:['领土与归属变化','Territorial changes'],ids:new Set([
    'succession','theodoric-ravenna','palermo-831','dublin-base','bari-emirate','jorvik',
    'bari-871','oleh-kyiv','fatimid-rise','rollo','dyflin','york-athelstan','toledo',
    'buyid-baghdad','york-eric','crete','antioch-969','ohrid','taifas','seljuk-baghdad','hastings',
    'bari-1071','palermo-1072','toledo-1085','granada-1090','el-cid','antioch-1098',
    'first-crusade','acre','tinchebray','beirut-1110','zaragoza','edessa','almohad-marrakesh',
    'lisbon','nur-al-din','mahdia-1160','ayyubids','damascus-1174','saladin','latin-empire',
    'valencia-1238','kyiv-1240','seville-1248','baghdad-1258','restoration','antioch-1268',
    'constantinople','granada','congress','rome-1870','treaty-london','verdun-843','prum-855','meerssen-870','ribemont-880'
  ])},
  faith:{name:['宗教与教会','Religion & church'],ids:new Set([
    'parthenon','temple','toledo-council','charlemagne','cadaver','magdeburg-abbey','otto-rome',
    'magdeburg-see','kyiv-baptism','sophia-quake','tithes','gniezno','sepulchre-1009','conrad',
    'kyiv-caves','humbert','abbey-dedication','henry-ban','canossa-road','clermont',
    'first-crusade','hospital','worms','lateran','cologne-relics','rouen-joan','peace-augsburg','venice-1177','frederick-rome'
  ])},
  treaty:{name:['外交、条约与联姻','Diplomacy, treaties & marriages'],ids:new Set([
    'rus-trade','rollo','pavia','gniezno','canossa-road','worms','bordeaux','peace-augsburg',
    'congress','treaty-london','verdun-843','prum-855','meerssen-870','ribemont-880','venice-1177','constance-1183'
  ])},
  city:{name:['城市与遗迹','Cities & monuments'],ids:new Set([
    'acropolis','parthenon','alexander-city','seleucus-antioch','valencia-founded','berytus',
    'temple','new-rome','ravenna-capital','theodoric-ravenna','beirut-quake','umayyad-damascus',
    'cordoba-emirate','round-city','idrisid-fez','samarra-capital','dublin-base','samarra-892',
    'magdeburg-abbey','cairo','almuizz','sophia-quake','tithes','sepulchre-1009','kyiv-caves',
    'abbey-dedication','marrakesh-founded','lubeck-founded','seville-capital','milan','citadel',
    'fez-jedid','fuggerei','quake','rome-1871','london-charter','milan-consuls','roncaglia','constance-1183','venice-council'
  ])},
  civic:{name:['地方建制','Local government'],ids:new Set(civic.map(e=>e.id))}
};
