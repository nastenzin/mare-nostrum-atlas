// Each date links to one or more sources in the atlas. Sites are modern
// reference points. The regional polygons are never edited to fit a story.
export const seriesByYear={
  867:{
    title:['法兰克的分治','The Frankish partitions'],place:'metz',
    text:['开局时，洛泰尔二世仍统治洛塔林吉亚。沿着几次分地协议，查看东西法兰克如何接收他的旧领。',
      'Lothair II still ruled Lotharingia at the start. Follow the partitions that eventually divided his lands between the East and West Franks.'],
    ids:['verdun-843','prum-855','metz-869','meerssen-870','ribemont-880']
  },
  1066:{
    title:['英格兰王位之争','The English succession'],place:'london',
    text:['9 月 15 日，英王仍是哈罗德二世。先看约克附近的两场战斗，再沿南岸追踪威廉从登陆到加冕的过程。',
      'Harold II was still king on 15 September. Follow the two battles near York, then trace William’s progress from the south coast to his coronation.'],
    ids:['abbey-dedication','harold-crowned','fulford','stamford','pevensey-landing','hastings','coronation','london-charter']
  },
  1178:{
    title:['皇帝与意大利城市','The emperor and Italian cities'],place:'milan',
    text:['皇帝和伦巴第诸城尚在停战期。把米兰的执政官裁决、皇帝的法令和后来的和约连起来读，看看城市能自行决定什么。',
      'The truce with the Lombard cities was still in force. Compare a Milanese ruling, imperial decrees and the eventual peace to see what towns could decide for themselves.'],
    ids:['milan-consuls','barbarossa','frederick-rome','roncaglia','milan','legnano','venice-1177','arles','constance-1183']
  }
};

export const openingPlaces={
  verdun:{name:['凡尔登','Verdun'],aliases:['凡爾登','Verdun-sur-Meuse'],xy:[5.3876,49.162],county:'c_verdun',coordSource:'https://en.wikipedia.org/wiki/Verdun'},
  prum:{name:['普吕姆','Prüm'],aliases:['普鲁姆','Pruem'],xy:[6.42444,50.20806],county:'c_echternach',coordSource:'https://en.wikipedia.org/wiki/Pr%C3%BCm'},
  metz:{name:['梅斯','Metz'],aliases:['梅兹'],xy:[6.18003,49.12035],county:'c_metz'},
  meerssen:{name:['梅尔森','Meerssen'],aliases:['墨尔森','Mersen'],xy:[5.75,50.88333],county:'c_maastricht',coordSource:'https://en.wikipedia.org/wiki/Meerssen'},
  ribemont:{name:['里布蒙','Ribemont'],aliases:['里贝蒙','Ribemont, Aisne'],xy:[3.4592,49.7964],county:'c_vermandois',coordSource:'https://en.wikipedia.org/wiki/Ribemont'},
  pevensey:{name:['佩文西','Pevensey'],aliases:['佩文西湾','Pevensey Bay'],xy:[0.3381,50.8206],county:'c_sussex',coordSource:'https://en.wikipedia.org/wiki/Pevensey'},
  piacenza:{name:['皮亚琴察','Piacenza'],aliases:['隆卡利亚','龙卡利亚','Roncaglia'],xy:[9.70056,45.04778],county:'c_piacenza',coordSource:'https://en.wikipedia.org/wiki/Piacenza'},
  venice:{name:['威尼斯','Venice'],aliases:['Venezia','Venetia'],xy:[12.335,45.43866],county:'c_venezia'},
  konstanz:{name:['康斯坦茨','Konstanz'],aliases:['康斯坦兹','Constance','Costanza'],xy:[9.18333,47.66667],county:'c_konstanz',coordSource:'https://en.wikipedia.org/wiki/Konstanz'}
};

const wallonia=path=>['瓦隆大区历史图集','Connaître la Wallonie','https://connaitrelawallonie.wallonie.be/histoire-et-symboles/histoire/atlas-historique/'+path];
const treccani=path=>['意大利百科全书','Treccani','https://www.treccani.it/enciclopedia/'+path+'/'];
export const openingRefs={
  partition:wallonia('le-partage-decisif-de-lempire-le-traite-de-verdun'),
  prum:wallonia('le-partage-de-lempire-de-lothaire-855'),
  metz:['法国国家图书馆','BnF','https://classes.bnf.fr/pdf/carolingiens1.pdf'],
  meerssen:['瓦隆大区历史年表','Connaître la Wallonie','https://connaitrelawallonie.wallonie.be/histoire/timeline/8-aout-870-le-traite-de-meerssen'],
  ribemont:wallonia('entre-francie-et-germanie-le-traite-de-ribemont-880'),
  harold:['英国王室','The Royal Family','https://www.royal.uk/harold-ii-r-jan-oct-1066'],
  'abbey-records':['威斯敏斯特教堂','Westminster Abbey','https://www.westminster-abbey.org/history/coronations-at-the-abbey/a-history-of-coronations/'],
  fulford:['英格兰历史遗产署','Historic England','https://historicengland.org.uk/listing/heritage-gateway/results/record/8962707c-eed5-4e59-beb1-dce060dc26ba/MYO4465'],
  pevensey:['英格兰遗产委员会','English Heritage','https://www.english-heritage.org.uk/visit/places/pevensey-castle/history/'],
  'london-charter':['伦敦金融城市政厅','City of London','https://news.cityoflondon.gov.uk/william-the-conquerors-1067-charter-on-rare-display-in-city-of-london/'],
  'milan-consuls':['伦巴第中世纪文书集','Codice diplomatico della Lombardia medievale','https://www.lombardiabeniculturali.it/cdlm/edizioni/lo/lodi-vescovo/carte/vescovile1117-07-04B'],
  'frederick-italy':treccani('federico-i-di-svevia-detto-il-barbarossa_%28Dizionario-di-Storia%29'),
  roncaglia:treccani('diete-di-roncaglia_%28Dizionario-di-Storia%29'),
  'roncaglia-site':treccani('roncaglia_%28Enciclopedia-Italiana%29'),
  constance:treccani('costanza_%28Enciclopedia-Italiana%29'),
  'great-council':treccani('maggior-consiglio_%28Dizionario-di-Storia%29')
};
export const openingNotes={
  prum:['prum','855 年的分治以普吕姆为名。三个儿子分别继承了洛泰尔一世统治区的一部分。','The partition named for Prüm divided Lothair I’s realm among his three sons.'],
  metz:['metz','秃头查理在这里接受洛塔林吉亚王冠。次年他与日耳曼人路易另作分地安排。','Charles the Bald received the crown of Lotharingia here. A partition followed the next year.'],
  pevensey:['pevensey','今天的城堡遗址曾位于伸入海湾的半岛上。标记取今镇坐标，海岸线已经改变。','The castle site once stood on a peninsula. The marker locates the modern settlement on a changed coastline.'],
  piacenza:['roncaglia-site','帝国议会在皮亚琴察以东的隆卡利亚举行，图钉标在今市区。','The diets met at Roncaglia east of Piacenza. The pin marks the modern city.'],
  venice:['great-council','威尼斯共和国的大议会参与立法和施政，也承担选举总督的职责。','The Great Council of the Venetian Republic exercised legislative and governing powers and elected the doge.'],
  milan:['milan-consuls','1117 年的文书记载了米兰执政官处理地产争议的裁决，可据此了解城市公社的运作。','A charter from 1117 records a property ruling by the consuls of Milan, evidence of the commune at work.'],
  konstanz:['constance','1183 年的和约在此缔结。条约中的自治权涉及伦巴第同盟诸城。','The peace concluded here in 1183 concerned the rights of the cities of the Lombard League.']
};

export const openingEvents=record=>[
  record('verdun-843',843,'verdun','partition','《凡尔登条约》分割法兰克帝国','Treaty of Verdun',
    '洛泰尔一世取得中部领地并保有皇帝称号，日耳曼人路易和秃头查理分别统治东部与西部。','Lothair I retained the imperial title and took the middle kingdom. Louis the German ruled in the east and Charles the Bald in the west.'),
  record('prum-855',855,'prum','prum','《普吕姆条约》分割中法兰克','Treaty of Prüm',
    '洛泰尔一世临终前把领地分给三个儿子。洛泰尔二世继承北部，路易二世保有意大利，查理获得普罗旺斯等地。','Lothair I divided his realm among three sons. Lothair II took the north, Louis II retained Italy, and Charles received Provence and adjoining lands.'),
  record('metz-869',869,'metz','metz','秃头查理在梅斯加冕','Charles the Bald crowned at Metz',
    '洛泰尔二世去世后，西法兰克国王秃头查理在梅斯加冕为洛塔林吉亚国王。','After Lothair II died, Charles the Bald, king of the West Franks, was crowned king of Lotharingia at Metz.',909),
  {...record('meerssen-870',870,'meerssen','meerssen','《梅尔森条约》分割洛塔林吉亚','Treaty of Meerssen',
    '日耳曼人路易与秃头查理瓜分洛泰尔二世的旧领。划分涉及一个个伯爵领、主教座城和修道院。','Louis the German and Charles the Bald divided Lothair II’s former realm, allocating counties, episcopal cities and abbeys.',808),
    aliases:['墨尔森条约','梅尔森条约','Treaty of Mersen']},
  record('ribemont-880',880,'ribemont','ribemont','《里布蒙条约》重划法兰克诸国边界','Treaty of Ribemont',
    '秃头查理的两位孙子把西法兰克在洛塔林吉亚的份额让给青年路易，这片区域由此归入东法兰克。','Two grandsons of Charles the Bald ceded the western share of Lotharingia to Louis the Younger, bringing the region into East Francia.'),
  {...record('harold-crowned',1066,'london','harold','哈罗德二世加冕为英王','Coronation of Harold II',
    '忏悔者爱德华去世次日，哈罗德·戈德温森继承英格兰王位并加冕。','Harold Godwinson succeeded Edward the Confessor and was crowned the day after Edward’s death.',106),
    note:['abbey-records','威斯敏斯特教堂认为仪式很可能在此举行，尚无同时代记录证实。','Westminster Abbey considers the venue likely but notes that no contemporary account confirms it.']},
  {...record('fulford',1066,'york','fulford','富尔福德之战','Battle of Fulford',
    '挪威国王哈拉尔击败埃德温和莫卡两位伯爵。地图以约克为参照，战事发生在城南的富尔福德一带。','Harald Hardrada defeated Earls Edwin and Morcar near Fulford, south of York. The pin marks York.',920),aliases:['富尔福德战役','Fulford Gate']},
  record('pevensey-landing',1066,'pevensey','pevensey','威廉在佩文西登陆','William lands at Pevensey',
    '斯坦福桥之战三天后，诺曼底公爵威廉率舰队进入佩文西湾，登陆后修筑临时防御工事。','Three days after Stamford Bridge, William of Normandy brought his fleet into Pevensey Bay. His troops built temporary defences after landing.',928),
  {...record('london-charter',1067,'london','london-charter','威廉一世确认伦敦市民旧权','William confirms the rights of Londoners',
    '威廉一世颁给伦敦市民的文书承认爱德华时代已有的法律地位，并保障子女继承父产的权利。','William I confirmed the legal standing Londoners had enjoyed under Edward and protected children’s rights to inherit their fathers’ property.'),civic:true,aliases:['伦敦特许状','William Charter']},
  {...record('milan-consuls',1117,'milan','milan-consuls','米兰执政官裁决地产争议','Milanese consuls rule on a property dispute',
    '应洛迪主教等人请求，米兰执政官在总主教和市民等人面前宣布部分地产转让和授封无效。','At the request of the bishop of Lodi and others, Milan’s consuls voided several transfers and grants in the presence of the archbishop and townspeople.',704),civic:true},
  record('frederick-rome',1155,'rome','frederick-italy','腓特烈一世在罗马加冕为帝','Frederick I crowned emperor in Rome',
    '在亚琛接受王冠三年后，腓特烈一世在罗马由教宗哈德良四世加冕为皇帝。','Three years after his royal coronation at Aachen, Frederick I received the imperial crown from Pope Adrian IV in Rome.',618),
  record('roncaglia',1158,'piacenza','roncaglia','隆卡利亚帝国议会重申君权','Diet of Roncaglia',
    '腓特烈一世召集诸侯、教士和城市代表，通过一系列法令，主张由皇帝掌握城市公社也在行使的权利。','Frederick I convened nobles, clergy and urban representatives. His decrees asserted imperial rights contested by the communes.'),
  record('venice-1177',1177,'venice','frederick-italy','皇帝与教宗在威尼斯议和','Treaty of Venice',
    '腓特烈一世承认亚历山大三世为合法教宗，并与伦巴第诸城市达成为期六年的停战协议。','Frederick I recognised Alexander III as pope and agreed to a six-year truce with the Lombard cities.'),
  record('constance-1183',1183,'konstanz','constance','《康斯坦茨和约》确认城市自治权','Peace of Constance',
    '威尼斯停战期满，皇帝承认伦巴第同盟诸城广泛的自治权，同时保留对执政官任命的批准权等权力。','As the truce expired, the emperor recognised broad autonomy for the Lombard cities while retaining powers including approval of consular appointments.',625),
  {...record('venice-council',1297,'venice','great-council','威尼斯收紧大议会准入资格','Venice restricts access to the Great Council',
    '威尼斯通过限制大议会成员资格的法令。此后数十年间，议席进一步集中在贵族家族手中。','Venice restricted eligibility for the Great Council. Further laws in the following decades concentrated membership in patrician families.'),civic:true,aliases:['大议会封闭','Serrata del Maggior Consiglio']}
];
