// ===================== THE MANAGEMENT - OYUN MOTORU v3 =====================
const P_BASE = 4000;          // aylık işçi başı üretim (gelişmişlik 1.0)
const GOLD_BASE = 6e7;        // ton başına altın fiyatı (başlangıç)

const HIGH = new Set(['United States of America','Canada','Australia','Japan','Germany','France','United Kingdom','Italy','Spain','Netherlands','Belgium','Switzerland','Austria','Sweden','Norway','Denmark','Finland','Iceland','Ireland','Luxembourg','Singapore','South Korea','Taiwan','New Zealand','United Arab Emirates','Qatar','Kuwait','Saudi Arabia','Brunei','Bahamas','Cyprus','Slovenia','Czechia','Estonia','Portugal','Greece','San Marino','Vatican','Bermuda','Cayman Is.','Jersey','Guernsey','Isle of Man','Faeroe Is.','Greenland','Puerto Rico','U.S. Virgin Is.','Guam','Lithuania','Latvia','Slovakia','British Virgin Is.']);
const UPMID = new Set(['Russia','China','Turkey','Brazil','Mexico','Argentina','Chile','Uruguay','Poland','Hungary','Croatia','Romania','Bulgaria','Serbia','Malaysia','Thailand','Kazakhstan','Oman','Panama','Costa Rica','Dominican Rep.','Botswana','South Africa','Gabon','Eq. Guinea','Mauritius','Seychelles','Trinidad and Tobago','Belarus','Montenegro','Macedonia','Bosnia and Herz.','Albania','Georgia','Armenia','Azerbaijan','Turkmenistan','Iran','Iraq','Libya','Algeria','Colombia','Peru','Ecuador','Paraguay','Jamaica','Cuba','Lebanon','Jordan','Fiji','Suriname','Guyana','New Caledonia','Falkland Is.','Anguilla','Turks and Caicos Is.','Montserrat','St. Kitts and Nevis','Saint Lucia','St. Vin. and Gren.','Saint Helena','American Samoa','N. Mariana Is.','Kosovo','Mongolia','Venezuela','Ukraine','Indonesia','Tonga','Samoa']);
const LOW = new Set(['Dem. Rep. Congo','Chad','Mali','Niger','Central African Rep.','S. Sudan','Somalia','Burundi','Malawi','Mozambique','Madagascar','Sierra Leone','Liberia','Guinea','Guinea-Bissau','Burkina Faso','Eritrea','Ethiopia','Afghanistan','Yemen','Haiti','Sudan','Uganda','Rwanda','Togo','Gambia','North Korea','Syria']);
const OLD = {'Japan':.30,'Italy':.24,'Germany':.23,'Portugal':.24,'Greece':.23,'Finland':.23,'Bulgaria':.23,'Spain':.21,'Croatia':.22,'Latvia':.22,'Lithuania':.21,'France':.22,'Sweden':.20,'Denmark':.21,'Austria':.20,'Netherlands':.20,'Belgium':.20,'Switzerland':.19,'United Kingdom':.19,'Hungary':.21,'Czechia':.21,'Slovenia':.21,'Estonia':.21,'Serbia':.21,'Romania':.20,'Poland':.19,'Ukraine':.18,'Russia':.16,'South Korea':.18,'Taiwan':.18,'China':.14,'Canada':.19,'United States of America':.17,'Cuba':.16,'Uruguay':.15,'Belarus':.17,'Georgia':.15,'Puerto Rico':.22,'Vatican':.55,'San Marino':.21,'Greenland':.10};
const MIN = {'Russia':30,'Saudi Arabia':55,'United Arab Emirates':25,'Kuwait':22,'Qatar':22,'Iraq':28,'Iran':25,'Venezuela':18,'Libya':14,'Algeria':12,'Nigeria':15,'Norway':15,'Kazakhstan':14,'South Africa':12,'Australia':28,'Canada':20,'United States of America':25,'China':30,'Chile':12,'Peru':10,'Dem. Rep. Congo':14,'Botswana':8,'Ghana':8,'Mongolia':8,'Brunei':6,'Oman':9,'Angola':12,'Brazil':12,'Indonesia':12,'Mexico':10,'Papua New Guinea':5,'Zambia':6,'Guyana':5,'Turkmenistan':9,'Eq. Guinea':4,'Gabon':4,'Trinidad and Tobago':3,'Azerbaijan':8,'Bolivia':4,'Mali':4,'Uzbekistan':6,'Turkey':4,'Greenland':3,'Sudan':5,'Guinea':4};
const GOLD0 = {'United States of America':8133,'Germany':3352,'Italy':2452,'France':2437,'Russia':2335,'China':2264,'Switzerland':1040,'Japan':846,'India':840,'Netherlands':612,'Turkey':600,'Taiwan':424,'Portugal':383,'Poland':400,'Uzbekistan':380,'Saudi Arabia':323,'United Kingdom':310,'Kazakhstan':300,'Lebanon':287,'Spain':282,'Austria':280,'Thailand':244,'Belgium':227,'Singapore':220,'Algeria':174,'Venezuela':161,'Philippines':160,'Brazil':130,'Iraq':150,'Egypt':127,'Sweden':126,'South Africa':125,'Mexico':120,'Libya':117,'Greece':114,'South Korea':104,'Romania':104,'Qatar':110,'Hungary':110,'Kuwait':79,'Indonesia':79,'Australia':80,'Denmark':66,'Pakistan':64,'Argentina':62,'Finland':49,'Bolivia':40,'Jordan':70,'Czechia':40,'Serbia':40};
const ARMY = {'North Korea':.045,'Russia':.008,'Eritrea':.02,'Singapore':.012,'South Korea':.012,'Taiwan':.008,'Armenia':.015,'Azerbaijan':.007,'Iran':.007,'Turkey':.0045,'Syria':.008,'Jordan':.009,'Greece':.0085,'Cuba':.0045,'Iraq':.0045,'Saudi Arabia':.0065,'United Arab Emirates':.007,'Oman':.009,'Kuwait':.004,'Pakistan':.0027,'Egypt':.004,'United States of America':.004,'China':.0014,'India':.001,'Vatican':.1};

const SILVER={'Mexico':530,'Peru':260,'China':280,'Chile':110,'Poland':110,'Bolivia':110,'Russia':110,'Australia':115,'Kazakhstan':85,'Argentina':65,'United States of America':85,'Sweden':30,'India':50};
const DIAMOND={'Russia':3200,'Botswana':800,'Canada':1300,'Dem. Rep. Congo':1000,'Angola':700,'South Africa':400,'Namibia':150,'Zimbabwe':200,'Sierra Leone':60,'Lesotho':25,'Australia':80,'Guinea':20,'Central African Rep.':30,'Liberia':10};
const COPPER={'Chile':450,'Peru':210,'Dem. Rep. Congo':200,'China':160,'United States of America':100,'Australia':70,'Zambia':65,'Russia':75,'Indonesia':70,'Mexico':60,'Kazakhstan':45,'Poland':33,'Canada':40,'Mongolia':25,'Iran':25,'Brazil':30,'Papua New Guinea':10,'Turkey':8};
// ---------- Özellikler (avantaj / dezavantaj) ----------
const TRAITS = {
 'Kontrol Dışı Nüfus':{t:-1,d:'Nüfusun bir kısmı devlete bağlı değil: vergi vermez, hizmet almaz, işçileri huzursuz eder.',f:x=>{x.ctrl*=0.55+0.25*x.r()}},
 'Çorak Topraklar':{t:-1,d:'Tarıma elverişli arazi çok az, işçi verimliliği düşük.',f:x=>{x.arable=0.08+0.2*x.r()}},
 'Yaşlanan Nüfus':{t:-1,d:'Emekli oranı yüksek; emekli maaşları bütçeyi ezer, savaşabilecek nüfus az.',f:x=>{x.e+=0.05;x.s-=0.02}},
 'Bürokratik Hantallık':{t:-1,d:'Devlet idaresi pahalı.',f:x=>{x.adminMul*=1.6}},
 'Etnik Bölünmüşlük':{t:-1,d:'Tüm halk gruplarının memnuniyeti düşük başlar, kontrol zayıf.',f:x=>{x.apMod-=8;x.ctrl*=0.9}},
 'Zayıf Altyapı':{t:-1,d:'İşçi başına üretim düşük.',f:x=>{x.prodMul*=0.78}},
 'Savunmasız Sınırlar':{t:-1,d:'Savunma gücü -%30.',f:x=>{x.defMul*=0.7}},
 'Dışa Bağımlı Ekonomi':{t:-1,d:'Krizlerden çok daha sık etkilenir.',f:x=>{x.risk*=1.9;x.prodMul*=0.92}},
 'Yüksek Devlet Maliyeti':{t:-1,d:'Küçük de olsa bir devlet işletmek pahalı: sabit idari giderler 2 kat.',f:x=>{x.adminMul*=2}},
 'Az Nüfus':{t:-1,d:'Ordu kurmak ve işgücü bulmak zor.',f:x=>{}},
 'Verimli Topraklar':{t:1,d:'Tarım arazisi bol ve verimli.',f:x=>{x.arable=0.88+0.12*x.r();x.prodMul*=1.12}},
 'Finans Merkezi':{t:1,d:'İşçi başına üretim çok yüksek.',f:x=>{x.prodMul*=1.9}},
 'Turizm Cenneti':{t:1,d:'Nüfustan bağımsız sabit turizm geliri.',f:x=>{x.flat+=1.5e6}},
 'Stratejik Liman':{t:1,d:'Ticaret geliri +%25.',f:x=>{x.prodMul*=1.25}},
 'Zengin Maden Yatakları':{t:1,d:'Altın/maden üretimi 2,5 kat.',f:x=>{x.mineral=Math.max(2,x.mineral*2.5)}},
 'Genç ve Dinamik Nüfus':{t:1,d:'Nüfus hızlı büyür, emekli az.',f:x=>{x.growth*=1.6;x.e=Math.max(0.02,x.e-0.03)}},
 'Savaşçı Gelenek':{t:1,d:'Ordu moral +%15, asker maliyeti -%15.',f:x=>{x.warrior=1}},
 'Doğal Kale':{t:1,d:'Dağlık arazi: savunma gücü +%45.',f:x=>{x.defMul*=1.45}},
 'Güçlü Devlet Geleneği':{t:1,d:'Kontrol tam, idare ucuz.',f:x=>{x.ctrl=Math.min(1,x.ctrl*1.12);x.adminMul*=0.7}},
};
const OVR = {
 'Russia':['Çorak Topraklar','Kontrol Dışı Nüfus','Zengin Maden Yatakları'],
 'Canada':['Çorak Topraklar','Yaşlanan Nüfus','Zengin Maden Yatakları'],
 'United States of America':['Bürokratik Hantallık','Etnik Bölünmüşlük','Verimli Topraklar'],
 'China':['Yaşlanan Nüfus','Kontrol Dışı Nüfus','Güçlü Devlet Geleneği'],
 'India':['Kontrol Dışı Nüfus','Zayıf Altyapı','Genç ve Dinamik Nüfus'],
 'Brazil':['Kontrol Dışı Nüfus','Bürokratik Hantallık','Verimli Topraklar'],
 'Australia':['Çorak Topraklar','Bürokratik Hantallık','Zengin Maden Yatakları'],
 'Japan':['Yaşlanan Nüfus','Dışa Bağımlı Ekonomi','Güçlü Devlet Geleneği'],
 'Germany':['Yaşlanan Nüfus','Bürokratik Hantallık','Güçlü Devlet Geleneği'],
 'Turkey':['Dışa Bağımlı Ekonomi','Bürokratik Hantallık','Savaşçı Gelenek','Stratejik Liman'],
 'Saudi Arabia':['Çorak Topraklar','Etnik Bölünmüşlük','Zengin Maden Yatakları'],
 'Egypt':['Çorak Topraklar','Zayıf Altyapı','Genç ve Dinamik Nüfus'],
 'Switzerland':['Yaşlanan Nüfus','Yüksek Devlet Maliyeti','Finans Merkezi','Doğal Kale'],
 'Singapore':['Az Nüfus','Savunmasız Sınırlar','Finans Merkezi','Stratejik Liman'],
 'Vatican':['Az Nüfus','Savunmasız Sınırlar','Yüksek Devlet Maliyeti','Turizm Cenneti'],
 'Afghanistan':['Kontrol Dışı Nüfus','Zayıf Altyapı','Doğal Kale','Savaşçı Gelenek'],
 'Mongolia':['Çorak Topraklar','Az Nüfus','Zengin Maden Yatakları'],
 'Italy':['Yaşlanan Nüfus','Bürokratik Hantallık','Turizm Cenneti'],
 'France':['Yaşlanan Nüfus','Bürokratik Hantallık','Verimli Topraklar'],
 'United Kingdom':['Yaşlanan Nüfus','Dışa Bağımlı Ekonomi','Finans Merkezi'],
 'North Korea':['Zayıf Altyapı','Dışa Bağımlı Ekonomi','Savaşçı Gelenek'],
 'Nigeria':['Kontrol Dışı Nüfus','Etnik Bölünmüşlük','Genç ve Dinamik Nüfus'],
 'Indonesia':['Kontrol Dışı Nüfus','Zayıf Altyapı','Stratejik Liman'],
 'Greenland':['Çorak Topraklar','Az Nüfus','Zengin Maden Yatakları'],
};
const L_DIS=['Kontrol Dışı Nüfus','Çorak Topraklar','Yaşlanan Nüfus','Bürokratik Hantallık','Etnik Bölünmüşlük','Zayıf Altyapı'];
const L_ADV=['Zengin Maden Yatakları','Verimli Topraklar','Genç ve Dinamik Nüfus','Güçlü Devlet Geleneği','Savaşçı Gelenek'];
const M_DIS=['Etnik Bölünmüşlük','Zayıf Altyapı','Bürokratik Hantallık','Dışa Bağımlı Ekonomi','Savunmasız Sınırlar','Çorak Topraklar','Kontrol Dışı Nüfus'];
const M_ADV=['Verimli Topraklar','Stratejik Liman','Doğal Kale','Genç ve Dinamik Nüfus','Savaşçı Gelenek','Zengin Maden Yatakları','Turizm Cenneti'];
const S_DIS=['Savunmasız Sınırlar','Dışa Bağımlı Ekonomi','Yüksek Devlet Maliyeti'];
const S_ADV=['Verimli Topraklar','Finans Merkezi','Turizm Cenneti','Stratejik Liman','Doğal Kale'];

function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let RND=Math.random;
