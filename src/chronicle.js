import {extraPlaces,extraNotes,extraRefs} from './gazetteer.js';
import {additions} from './annals.js';
import {medievalPlaces,medievalNotes,medievalRefs,medievalEvents} from './medieval.js';
import {openingPlaces,openingNotes,openingRefs,openingEvents} from './openings.js';

// Modern reference points, see ATTRIBUTION.md. Aliases include nearby landmarks for search.
export const places = {
  ...extraPlaces,
  ...medievalPlaces,
  ...openingPlaces,
  istanbul:{name:['伊斯坦布尔','Istanbul'], aliases:['君士坦丁堡','Constantinople','拜占庭','Byzantion','Byzantium','İstanbul'], xy:[28.97428,41.01760],county:'c_byzantion',compare:[28.85,41.07]},
  rome:{name:['罗马','Rome'],aliases:['Roma'],xy:[12.48131,41.89790],county:'c_roma_urbs'},
  cairo:{name:['开罗','Cairo'],aliases:['al-Qāhira','القاهرة'],xy:[31.24802,30.05191],county:'c_cairo'},
  jerusalem:{name:['耶路撒冷','Jerusalem'],aliases:['Al-Quds','Yerushalayim'],xy:[35.20663,31.77841],county:'c_jerusalem'},
  london:{name:['伦敦','London'],aliases:['威斯敏斯特','Westminster','西敏寺'],xy:[-0.11867,51.50194],county:'c_middlesex'},
  battle:{name:['巴特尔','Battle'],aliases:['黑斯廷斯战场','Hastings battlefield'],xy:[0.49,50.91],county:'c_sussex'},
  paris:{name:['巴黎','Paris'],aliases:['巴士底狱','Bastille'],xy:[2.35299,48.85809],county:'c_ile_de_france'},
  arles:{name:['阿尔勒','Arles'],aliases:['圣特罗菲姆教堂','Saint-Trophime'],xy:[4.628,43.677],county:'c_arles'},
  vienna:{name:['维也纳','Vienna'],aliases:['Wien'],xy:[16.36469,48.20196],county:'c_vienna'},
  granada:{name:['格拉纳达','Granada'],aliases:['غرناطة'],xy:[-3.58501,37.16498],county:'c_granada'},
  lisbon:{name:['里斯本','Lisbon'],aliases:['Lisboa'],xy:[-9.14681,38.72467],county:'c_lisboa'}
};

// Historical names are lookup aids, not discrete dates of administrative succession.
export const placeNotes={
  ...extraNotes,
  ...medievalNotes,
  ...openingNotes,
  istanbul:['istanbulName','古代拜占庭城在 4 世纪得名君士坦丁堡。今称伊斯坦布尔。','Ancient Byzantion became Constantinople in the fourth century. Its modern name is Istanbul.'],
  cairo:['fatimid','开罗建于 969 年，在旧都福斯塔特以北。两个地点不可直接互换。','Cairo was founded in 969 north of the earlier capital Fustat. The two sites are distinct.'],
  arles:['arelate','古名阿雷拉特（Arelate）在罗马殖民城建立前就已使用。','The name Arelate predates the Roman colony.'],
  london:['londinium','罗马时期的伦蒂尼恩（Londinium）位于今天的伦敦金融城一带。','Roman Londinium occupied the area of today’s City of London.'],
  jerusalem:['judea','罗马时期曾改称埃利亚·卡皮托利纳（Aelia Capitolina）。','Under Rome the city was also known as Aelia Capitolina.'],
  paris:['lutetia','卢泰西亚（Lutetia）是巴黎地区的古地名，高卢时期聚落的位置仍有争议。','Lutetia is an ancient name associated with Paris. The location of the Gallic settlement is debated.'],
  vienna:['vindobona','罗马时期的文多博纳（Vindobona）军营位于今维也纳。','The Roman military camp of Vindobona stood in what is now Vienna.'],
  lisbon:['olisipo','罗马时期的城市称为奥利西波（Olisipo）。','The Roman city was known as Olisipo.']
};
export const references = {
  ...extraRefs,
  ...medievalRefs,
  ...openingRefs,
  istanbulName:['联合国教科文组织','UNESCO','https://whc.unesco.org/en/documents/9454'],
  arelate:['阿尔勒市遗产名录','Ville d’Arles','https://www.patrimoine.ville-arles.fr/index.php?action=site&id=12'],
  londinium:['伦敦博物馆','London Museum','https://www.londonmuseum.org.uk/collections/london-stories/timeline-roman-london-londinium/'],
  lutetia:['法国文化部','Ministère de la Culture','https://archeologie.culture.gouv.fr/paris/en/gallic-lutetia'],
  vindobona:['维也纳市政府','City of Vienna','https://www.wien.gv.at/en/education/history-romans'],
  olisipo:['里斯本博物馆','Museu de Lisboa','https://museudelisboa.pt/exposicoes.html/events/10413-escolas-teatro-2000-anos/'],
  denarius:['大都会博物馆','The Met','https://www.metmuseum.org/art/collection/search/259194'],
  constantine:['世界历史百科全书','World History Encyclopedia','https://www.worldhistory.org/Constantine_VII/'],
  arles:['阿尔勒市遗产名录','Ville d’Arles','https://patrimoine.ville-arles.fr/index.php?idx=11&obj=edifice&quartier=15&site=0'],
  balkans:['一战国际百科全书','1914–1918 Online','https://encyclopedia.1914-1918-online.net/article/balkan-wars-1912-1913/?format=pdf#page=3'],
  augustus: ["大都会博物馆","The Met","https://www.metmuseum.org/essays/augustan-rule-27-b-c-14-a-d"],
  judea: ["大都会博物馆","The Met","https://www.metmuseum.org/zh/toah/ht/05/wae.html"],
  byz: ["大都会博物馆","The Met","https://www.metmuseum.org/essays/byzantium-ca-330-1453"],
  honorius: ["罗马皇帝传记数据库","De Imperatoribus Romanis","https://roman-emperors.sites.luc.edu/honorius.htm"],
  frank: ["大都会博物馆","The Met","https://www.metmuseum.org/toah/ht/06/euwf"],
  basil: ["罗马皇帝传记数据库","De Imperatoribus Romanis","https://roman-emperors.sites.luc.edu/EudInger.htm"],
  fatimid: ["埃及旅游和文物部","Egypt · MoTA","https://egymonuments.gov.eg/historical-periods/fatimids-dynasty/"],
  hastings: ["英格兰历史遗产委员会","Historic England","https://historicengland.org.uk/listing/the-list/list-entry/1000013?section=official-list-entry"],
  abbey: ["威斯敏斯特教堂","Westminster Abbey","https://www.westminster-abbey.org/abbey-commemorations/royals/william-i-the-conqueror"],
  crusades: ["大都会博物馆","The Met","https://www.metmuseum.org/essays/the-crusades-1095-1291"],
  ayyubid: ["大都会博物馆","The Met","https://www.metmuseum.org/essays/the-art-of-the-ayyubid-period-ca-1171-1260"],
  citadel: ["埃及旅游和文物部","Egypt · MoTA","https://egymonuments.gov.eg/en/monuments/the-towers-citadel-of-salah-al-din-ayyubi/"],
  granada: ["阿尔罕布拉宫管理局","Patronato de la Alhambra","https://www.alhambra-patronato.es/wp-content/uploads/2021/06/Guerra-de-Granada_cap1_Principio-del-fin_2.pdf#page=1"],
  quake: ["里斯本城市研究室","Estudos Olisiponenses","https://geo.lisboa.pt/atividades-e-difusao/investigacao/detalhe/o-terramoto-de-1-de-novembro-de-1755"],
  bastille: ["法国总统府","Élysée","https://www.elysee.fr/en/french-presidency/bastille-day-14-july"],
  congress: ["哈布斯堡世界","World of the Habsburgs","https://www.habsburger.net/en/events/congress-vienna-181415"],
  vienna: ["维也纳市政府","City of Vienna","https://www.wien.gv.at/en/education/history-ringstrasse-period"],
  growth: ["维也纳市政府","City of Vienna","https://www.wien.gv.at/en/education/history-growth"],
  paris: ["巴黎档案馆","Archives de Paris","https://archives.paris.fr/archives-numerisees/documents-iconographiques/plans-parcellaires"],
  istanbul: ["伊斯坦布尔城市史","History of Istanbul","https://istanbultarihi.ist/451-districts-and-neighborhoods-of-istanbul-"],
  rome: ["罗马市政府","Roma Capitale","https://www.comune.roma.it/web-resources/cms/documents/Struttura_sociale_popolazione_di_Roma_1861-1961.pdf#page=30"],
  jerusalem: ["耶路撒冷城市史词典","Jerusalem Story","https://www.jerusalemstory.com/en/lexicon/mutasarrifate-jerusalem"],
  lisbon: ["里斯本市档案馆","Arquivo Municipal de Lisboa","https://arquivomunicipal.lisboa.pt/fileadmin/arquivo_municipal/difusao/publicacoes/IDD/AML_guia_de_fundos_01.pdf#page=46"],
  london: ["英国议会下院图书馆","House of Commons Library","https://researchbriefings.files.parliament.uk/documents/RP06-60/RP06-60.pdf#page=65"],
  westminster: ["威斯敏斯特市议会","Westminster City Council","https://www.westminster.gov.uk/leisure-libraries-and-community/archives/history-westminster-city-council/westminster-city-council"]
};

// Astronomical years. Omitted month/day means year resolution only.
const record=(id,year,place,ref,zh,en,detail,english,md=null)=>({
  id,year,place,ref,title:[zh,en],text:[detail,english],md
});
const initialEvents=[
  record('caesar',-43,'rome','denarius','凯撒遇刺','Assassination of Julius Caesar',
    '尤利乌斯·凯撒在罗马遇刺。后来布鲁图斯发行银币，纪念三月十五日的刺杀。','Julius Caesar was assassinated in Rome. Brutus later marked the Ides of March on a silver coin.',315),
  record('augustus',-26,'rome','augustus','奥古斯都与元首制','The Principate of Augustus',
    '屋大维获“奥古斯都”尊号，罗马进入元首制时期。','Octavian received the title Augustus. His rule marks the beginning of the Roman Principate.'),
  record('temple',70,'jerusalem','judea','罗马军攻入耶路撒冷','The siege of Jerusalem',
    '提图斯率领罗马军队攻下耶路撒冷，第二圣殿被毁。','Roman troops led by Titus took Jerusalem. The Second Temple was destroyed.'),
  record('new-rome',330,'istanbul','byz','定都君士坦丁堡','A capital on the Bosporus',
    '君士坦丁一世把帝国的统治中心迁到博斯普鲁斯海峡旁的拜占庭城，后称君士坦丁堡。','Constantine I moved the imperial capital to Byzantion on the Bosporus, known subsequently as Constantinople.'),
  record('succession',395,'istanbul','honorius','罗马帝国东西分治','Two imperial courts',
    '狄奥多西一世去世后，阿卡狄乌斯统治东部，霍诺留统治西部。地图标出东部朝廷所在的君士坦丁堡。','After Theodosius I died, Arcadius ruled in the east and Honorius in the west. The pin marks the eastern court at Constantinople.'),
  record('charlemagne',800,'rome','frank','查理曼在罗马加冕','Charlemagne crowned in Rome',
    '圣诞节当天，教宗利奥三世在罗马为法兰克国王查理曼加冕。','Pope Leo III crowned Charlemagne, king of the Franks, as emperor in Rome on Christmas Day.',1225),
  record('basil',867,'istanbul','basil','巴西尔一世掌权','Basil I takes power',
    '9 月 23 日至 24 日夜间，米哈伊尔三世遇害，巴西尔一世独掌帝位。跳转至 24 日。','Michael III was killed on the night of 23–24 September. Basil I became sole emperor. The link uses the 24th.',924),
  record('constantine-vii',945,'istanbul','constantine','君士坦丁七世亲政','Constantine VII takes control',
    '罗曼努斯一世的两个儿子被逐出君士坦丁堡，君士坦丁七世开始亲政。','Two sons of Romanos I were expelled from Constantinople, leaving Constantine VII to rule in his own right.',127),
  record('cairo',969,'cairo','fatimid','法蒂玛王朝营建开罗','The founding of Cairo',
    '法蒂玛军队进入埃及，在福斯塔特以北兴建新城开罗。更早年份的标记仅指今天的地点。','The Fatimids entered Egypt and founded Cairo north of Fustat. Earlier maps use the pin only as a present-day reference.'),
  record('hastings',1066,'battle','hastings','黑斯廷斯战役','Battle of Hastings',
    '诺曼底公爵威廉击败英王哈罗德二世。战场位于今天的巴特尔镇一带。','William of Normandy defeated Harold II of England near today’s town of Battle.',1014),
  record('coronation',1066,'london','abbey','威廉一世加冕','Coronation of William I',
    '征服者威廉在威斯敏斯特教堂加冕为英格兰国王，距黑斯廷斯战役已两个多月。','William the Conqueror was crowned king of England at Westminster Abbey, over two months after Hastings.',1225),
  record('first-crusade',1099,'jerusalem','crusades','第一次十字军攻占耶路撒冷','Crusaders take Jerusalem',
    '经过约五周围攻，第一次十字军攻入耶路撒冷。','After a siege lasting about five weeks, the armies of the First Crusade captured Jerusalem.',715),
  record('ayyubids',1171,'cairo','ayyubid','埃及阿尤布政权兴起','Ayyubid rule in Egypt',
    '萨拉丁宣布法蒂玛哈里发政权终结，建立阿尤布苏丹国。','Saladin ended the Fatimid caliphate and established the Ayyubid sultanate.'),
  record('citadel',1176,'cairo','citadel','萨拉丁始建开罗城堡','Cairo Citadel begun',
    '萨拉丁开始修建开罗城堡，后续工程延续至继任者时期。','Saladin began work on Cairo’s citadel. Construction continued under his successors.'),
  record('arles',1178,'arles','arles','腓特烈一世在阿尔勒加冕','Frederick crowned at Arles',
    '皇帝腓特烈一世“红胡子”在圣特罗菲姆教堂加冕为阿尔勒国王。','Emperor Frederick Barbarossa was crowned king of Arles at Saint-Trophime.'),
  record('saladin',1187,'jerusalem','crusades','萨拉丁夺回耶路撒冷','Saladin retakes Jerusalem',
    '10 月，萨拉丁率领的军队重新控制耶路撒冷。','In October, forces led by Saladin regained Jerusalem.'),
  record('latin-empire',1204,'istanbul','crusades','君士坦丁堡陷落于十字军','The Fourth Crusade',
    '第四次十字军洗劫君士坦丁堡，拉丁帝国在此建立。','The Fourth Crusade sacked Constantinople. The city became the seat of the Latin Empire.'),
  record('restoration',1261,'istanbul','byz','拜占庭收复君士坦丁堡','Byzantine rule restored',
    '拜占庭人重新控制君士坦丁堡，拉丁帝国在此的统治结束。','The Byzantines regained Constantinople, ending Latin rule in the city.'),
  record('constantinople',1453,'istanbul','byz','奥斯曼攻占君士坦丁堡','Fall of Constantinople',
    '奥斯曼军队攻占君士坦丁堡，拜占庭皇帝在这座城市的统治结束。','Ottoman forces took Constantinople, ending Byzantine imperial rule in the city.'),
  record('granada',1492,'granada','granada','格拉纳达交城','Surrender of Granada',
    '末代纳斯里德君主将格拉纳达交给卡斯蒂利亚和阿拉贡的两位君主。','The last Nasrid ruler surrendered Granada to the monarchs of Castile and Aragon.',102),
  record('quake',1755,'lisbon','quake','里斯本大地震','Lisbon earthquake',
    '万圣节上午，强震袭击了正在举行节日礼拜的里斯本。','A major earthquake struck Lisbon on the morning of All Saints’ Day during religious services.',1101),
  record('bastille',1789,'paris','bastille','攻占巴士底狱','Storming of the Bastille',
    '巴黎民众攻占巴士底狱，这座王室监狱成为法国大革命的象征。','Parisians stormed the Bastille. The royal prison became a symbol of the French Revolution.',714),
  record('congress',1815,'vienna','congress','维也纳会议落幕','Congress of Vienna concludes',
    '在 1814 至 1815 年的会议上，欧洲列强磋商拿破仑战争后的政治秩序。','European powers met in Vienna in 1814–15 to negotiate the political order after the Napoleonic wars.'),
  record('rome-1870',1870,'rome','rome','教宗国在罗马的统治结束','End of papal rule in Rome',
    '意大利军队进入罗马。此后关于并入意大利王国的公投于 10 月举行。','Italian troops entered Rome. A plebiscite on joining the Kingdom of Italy followed in October.',920),
  record('treaty-london',1913,'london','balkans','巴尔干诸国与奥斯曼签订伦敦条约','Treaty of London',
    '第一次巴尔干战争的交战方在伦敦签署初步和约，奥斯曼帝国在欧洲的领土大幅缩减。','The Balkan allies and the Ottoman Empire signed a preliminary peace treaty in London, sharply reducing Ottoman territory in Europe.',530)
];

const initialCivic=[
  record('vienna-1850',1850,'vienna','vienna','维也纳首次扩界','Vienna expands',
    '维也纳并入线墙以内的近郊，并将这些地区编入市区。','Vienna incorporated suburbs inside the Linienwall and organized them into districts.'),
  record('istanbul-1855',1855,'istanbul','istanbul','伊斯坦布尔设置市政机构','A municipality for Istanbul',
    '市政机构成立，城内原有的街区组织逐步调整。','The creation of a municipality prompted changes in the organization of neighbourhoods.'),
  record('paris-1860',1860,'paris','paris','巴黎从十二区扩为二十区','Paris grows to 20 districts',
    '巴黎全部或部分并入周边市镇，原有的 12 个区改编为 20 个区。','Paris annexed all or part of neighbouring communes. Its 12 arrondissements were reorganized into 20.',101),
  record('istanbul-1868',1868,'istanbul','istanbul','伊斯坦布尔划为十四区','Istanbul divided into 14 districts',
    '市政条例将伊斯坦布尔划为 14 个市政区，范围包括海峡两岸。','A municipal regulation divided Istanbul into 14 districts on both shores of the Bosporus.'),
  record('rome-1871',1871,'rome','rome','罗马成为意大利王国首都','Rome becomes the capital',
    '意大利王国以法律确立罗马的首都地位。','A law established Rome as the capital of the Kingdom of Italy.'),
  record('jerusalem-1872',1872,'jerusalem','jerusalem','耶路撒冷成为直辖行政区','Jerusalem’s separate district',
    '奥斯曼帝国正式确认耶路撒冷区的独立行政地位，由中央直辖。','The Jerusalem district acquired separate administrative status under direct Ottoman central government.'),
  record('istanbul-1877',1877,'istanbul','istanbul','伊斯坦布尔增设市政区','Istanbul expands to 20 districts',
    '新市政法将伊斯坦布尔的市政区从 14 个增至 20 个。','A municipal law increased the number of districts from 14 to 20.'),
  record('lisbon-1885',1885,'lisbon','lisbon','里斯本市政改革','Lisbon municipal reform',
    '改革法规定里斯本分为四个行政区，并撤销贝伦市政机构。','The reform law divided Lisbon into four administrative districts and abolished the municipal council of Belém.'),
  record('london-1889',1889,'london','london','伦敦郡议会成立','London County Council established',
    '根据 1888 年《地方政府法》，伦敦郡议会成立。','The Local Government Act 1888 led to the creation of London County Council.'),
  record('vienna-1890',1890,'vienna','growth','维也纳再次扩界','More suburbs join Vienna',
    '1890 至 1892 年，多瑙河以南的一批市镇陆续并入维也纳。','Between 1890 and 1892, Vienna absorbed a group of communities south of the Danube.'),
  record('westminster-1900',1900,'london','westminster','威斯敏斯特建市','City of Westminster formed',
    '伦敦的多个教区合并组成当时的威斯敏斯特市。','Several parishes in London came together to form the City of Westminster of that period.'),
  record('vienna-1904',1904,'vienna','growth','弗洛里茨多夫并入维也纳','Floridsdorf joins Vienna',
    '弗洛里茨多夫被纳入维也纳市域。','Vienna added Floridsdorf to its municipal territory.')
].map(e=>({...e,civic:true}));

export const records=[...initialEvents,...initialCivic,...additions(record),...medievalEvents(record),...openingEvents(record)]
  .sort((a,b)=>a.year-b.year||(a.md||0)-(b.md||0));
export const events=records.filter(e=>!e.civic);
export const civic=records.filter(e=>e.civic);
export const coversYear=(e,y)=>e.year<=y&&y<=(e.until??e.year);
