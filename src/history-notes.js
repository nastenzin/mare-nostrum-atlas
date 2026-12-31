// Historical scope notes for the gap-fill lens. These never set CK3 state.
// For year-level chronologies use only full interior years of each period.
const notes=[
  {counties:['c_essex','c_middlesex'],from:940,to:945,
    text:['英格兰王室年表将埃德蒙一世的在位期列为 939–946 年。王位记录不能确定本地伯爵是谁。',
      'The English royal chronology dates Edmund I to 939–946. The royal succession does not identify the local count.'],
    refs:[['The Royal Family · Edmund I','https://www.royal.uk/edmund-i-r-939-946']]},
  {counties:['c_rouen'],from:943,to:995,
    text:['卡昂大学的史料注释将理查一世列为 942–996 年的鲁昂伯爵。诺曼底的统治范围在此期间仍有变化。',
      'The Caen edition identifies Richard I as count of Rouen in 942–996. The extent of Norman power changed during this period.'],
    refs:[['Université de Caen · De abbatibus','https://emmsm.unicaen.fr/norecrit/deabbatibus/De_abbatibus_fr.xml/fr.de_abbatibus.1.html'],
      ['Cambridge · Norman Rule in Normandy','https://www.cambridge.org/core/books/abs/norman-rule-in-normandy-9111144/conclusion/AC0D3CBD2D0B46EB607438BB41CF1F67']]},
  {counties:['c_cairo','c_giza','c_alexandria','c_damietta','c_fayyum','c_asyut','c_aswan'],from:936,to:968,
    text:['935–969 年间，埃及由伊赫什德王朝自治，受阿拔斯朝承认。图集中的大范围政权轮廓不能说明地方直辖关系。',
      'Egypt was governed by the autonomous Ikhshidids in 935–969 under Abbasid recognition. The broad outline cannot establish direct local rule.'],
    refs:[['Library of Congress · Egypt, a country study','https://tile.loc.gov/storage-services/master/frd/frdcstdy/eg/egyptcountrystud00metz/egyptcountrystud00metz.pdf#page=63'],
      ['Yaacov Lev · Medieval Egypt','https://edinburghuniversitypress.com/media/resources/9781474459266_The_Administration_of_Justice_in_Medieval_Egypt_Introduction.pdf#page=32']]},
  {counties:['c_cairo'],from:867,to:968,
    text:['游戏中的“开罗”是地理索引。法蒂玛王朝在 969 年征服埃及后始建开罗新城。',
      'Cairo is a geographic key here. The Fatimids founded the new city following their conquest of Egypt in 969.'],
    refs:[['The Metropolitan Museum of Art · Egypt, 500–1000','https://artistproject.metmuseum.org/toah/ht/06/afe.html']]}
];
export function contextNotes(key,year){
  return notes.filter(n=>year>=n.from&&year<=n.to&&n.counties.includes(key));
}
