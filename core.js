'use strict';
// Türkiye saati, UTC+3. Güneşin geometrik yüksekliği, deniz seviyesinde standart doğuş/batış.
const pad=n=>String(n).padStart(2,'0'), dayMs=86400000;
const localNow=()=>new Date(Date.now()+10800000).toISOString();
function addDay(d,i){return new Date(Date.parse(d)+dayMs*i).toISOString().slice(0,10)}
function dateTR(d,week=false){return new Date(d+'T12:00:00Z').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:week?'long':undefined})}
const asTime=m=>pad(Math.floor(Math.round(m)/60)%24)+':'+pad(Math.round(m)%60);
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const rad=Math.PI/180, sin=a=>Math.sin(a*rad),cos=a=>Math.cos(a*rad),round=Math.round;
function solar(d,m,place){
 const t=(Date.parse(d)+(m-180)*60000)/dayMs-10957.5;
 const M=357.529+0.98560028*t,L=280.459+0.98564736*t+1.915*sin(M)+0.020*sin(2*M),e=23.439-0.00000036*t;
 const dec=Math.asin(sin(e)*sin(L))/rad, ra=Math.atan2(cos(e)*sin(L),cos(L))/rad;
 const H=280.46061837+360.98564736629*t+place.lon-ra;
 const alt=Math.asin(sin(place.lat)*sin(dec)+cos(place.lat)*cos(dec)*cos(H))/rad;
 const az=(180+Math.atan2(sin(H),cos(H)*sin(place.lat)-sin(dec)*cos(place.lat)/cos(dec))/rad+360)%360;
 return {alt,az}
}
const sunCache=new Map();
function sunlight(d,p){
 let key=d+'@'+p.lat+','+p.lon;
 if(sunCache.has(key))return sunCache.get(key);
 const cross=(a,morning)=>{let l=morning?0:810,r=morning?810:1440;for(let i=0;i<18;i++){let mid=(l+r)/2;if((solar(d,mid,p).alt<a)===morning)l=mid;else r=mid}return round(r)};
 const v=[-6,-4,-.833,6,6,-.833,-4,-6].map((a,i)=>cross(a,i<4));
 sunCache.set(key,v);return v
}
function phase(d,m,p){
 const v=sunlight(d,p);
 if(m<v[0]||m>=v[7])return 'Gece';
 if(m<v[1]||m>=v[6])return 'Mavi saat';
 return m<v[3]||m>=v[4]?'Altın saat':'Gündüz'
}
const dirs=['Kuzey','Kuzeydoğu','Doğu','Güneydoğu','Güney','Güneybatı','Batı','Kuzeybatı'];
const cams=['Sony A7 IV','Mini 3 Pro','iPhone 11','Canon G7 X II'],subjects=['Portre','Sokak','Manzara','Detay'],lights=['Güneşli','Bulutlu','Gölge','Altın saat','Mavi saat','Gece','İç mekân'];
const glass=['50 mm f/1.2 GM','24 mm eşdeğer · f/1.7','1× geniş · f/1.8','24–100 mm eşdeğer · f/1.8–2.8'];
// G7 X Mark II. The middle setting uses a conservative aperture at intermediate zoom.
function canonLens(s){
 const index=s.zoom||[3,2,1,1][s.scene];
 return {index,mm:[0,24,35,100][index],max:index===1?1.8:2.8}
}
function canonSettings(s,light){
 const {scene:i,video,rate}=s,{mm,max,index}=canonLens(s);
 const still=!video&&s.tripod&&i>=2,dim=light>=4,slow=rate===1;
 const bright=light===0;
 const ideal=still?[2.8,4,5.6,4]:dim?[1.8,1.8,2.8,2.8]:[2.8,4,5.6,4];
 const aperture=Math.max(max,ideal[i],video&&bright?(slow?5.6:8):0);
 const shutter=video?(slow?100:50):Math.max(index===3?160:0,(dim?[160,250,60,125]:[250,500,125,250])[i]);
 const main=[['Diyafram','f/'+aperture],[video||still?'Enstantane':'Hedef hız',still?'Oto':'1/'+shutter],['ISO',still?'125':'Otomatik']];
 const nd=video?(bright?'Açık · 3 stop':light<=2?'Gerekirse aç':'Kapalı'):(dim?'Kapalı':'Otomatik');
 const rows=[['Çekim modu',video?'Manuel film':'Av · Diyafram önceliği'],['Odak uzaklığı',mm+' mm eşdeğer'],['Dahili ND',nd]];
 if(video)rows.push(['PAL kayıt',slow?'Full HD · 50p':'Full HD · 25p'],['Premiere · 25p',slow?'%50':'%100'],['Beyaz dengesi',['Gün ışığı','Bulutlu','Bulutlu','Gün ışığı','Gün ışığı','Özel','Özel'][light]]);
 else rows.push(['Netleme',i===0?'Yüz + Takip':i===1?'Servo AF':'1 nokta AF'],['Dosya biçimi','RAW + JPEG'],still?['Zamanlayıcı','2 sn']:['Beyaz dengesi','Otomatik']);
 let tip=[
 index===1?'Geniş açıda yüzü merkeze al ve çok yaklaşma.':'Yüze netle. Arka planı yumuşatmak için modelle arka plan arasında mesafe bırak.',
 'Hareketi dondurmak için Tv moduna geçebilirsin.',
 'Ufku düz tut. Yakın ve uzak ayrıntıları büyüterek kontrol et.',
 index===1?'Geniş uçta ön mercekten en az 5 cm mesafe bırak.':'Yakında netleyemezsen geri çekil. Tele uçta minimum mesafe yaklaşık 40 cm.'
 ][i];
 if(video){
  if(i===1)tip='Yürürken kamerayı iki elle sabitle ve kısa adımlar at.';
  tip+=' '+(dim&&slow?'Işık yetersizse 25p ve 1/50 seç.':light<=2?'Parlak alanları kontrol et. ND açıkken hâlâ fazla ışık varsa diyaframı kıs.':'Kayıttan önce beyaz dengesini sahneye göre ayarla.');
 }else if(still)tip='Tripodu sabitle ve zamanlayıcıyı kullan. '+tip;
 else tip+=' Av modunda hızı makine seçer. Yarım basarak hedef hızı kontrol et.';
 return {main,rows,tip}
}
function recommendations(s,light,w){
 if(s.cam===3)return canonSettings(s,light);
 const {cam:c,video:v,scene:i,rate:r,tripod,app,profile}=s;
 const sony=c===0,drone=c===1,native=c===2&&(!v||!app),dim=light>=4,night=light===5,still=tripod&&!v&&!drone&&i>=2;
 const fps=(native?[25,120,240]:[25,50,100])[r],shutter=fps*2;
 const wb=['5500 K','6300 K','6800 K','5600 K','5600 K','4000 K','3500 K'][light];
 let aperture=sony?(dim?[1.4,1.8,4,2.8]:[1.8,2.8,8,4])[i]:drone?1.7:1.8;
 if(still&&sony)aperture=i===2?8:5.6;
 const f='f/'+aperture,minimum=(dim?[160,250,60,125]:[250,500,125,250])[i];
 const focus=['AF-C · Göz AF','AF-C · Takip','AF-S · Spot M','AF-S · Spot S'][i];
 const exposure=['Göze netle. Yüzü ışığa doğru çevir, arka planla araya mesafe koy.','Hareketi dondurmak için enstantaneyi hızlandır. Gölgelerde ISO değerini takip et.','Ufku düz tut. Yakın ve uzak detayları büyüterek netliği kontrol et.','En önemli dokuya netle. Daha fazla detay için diyaframı kıs.'][i];
 let main,rows=[],tip=exposure;
 if(native){
 main=[['Lens','1×'],[v?'Kayıt':'Mod',v?(r?'HD':'4K'):night?'Gece':i===0?'Portre':'Foto'],[v?'Hız':'Pozlama',v?fps+' fps':light===0?'−0.3 EV':'0 EV']];
 rows=[['Netleme','AE/AF kilidi'],['Beyaz dengesi','Otomatik'],['Uygulama','Apple Kamera'],[v?'Oynatma':'Destek',v?r?'Ağır çekim':'Gerçek zamanlı':still?'Tripod':'Elde']];
 tip=v?(r?'Ağır çekimde bol ışık kullan. Yapay ışıkta titremeyi deneme kaydıyla kontrol et.':'Ayarlar › Kamera › Video Kaydı içinde PAL biçimlerini aç. Konuya basılı tutarak pozlama ve netliği kilitle.'):night?'Gece modu otomatik açıldığında çekim bitene kadar telefonu sabit tut.':exposure.replace('diyaframı kıs','biraz uzaklaş');
 }else if(v){
 const iso=sony?'Otomatik':drone?'100':'En düşük';
 const stop=Math.max(0,round([15,13,12,10,7,4,7][light]-Math.log2(aperture*aperture*shutter)-(c===2?2:0)));
 const nd=stop?'ND'+Math.pow(2,stop)+' · '+stop+' stop':'Filtresiz';
 main=[['Diyafram',f],['Enstantane','1/'+shutter],['ISO',dim&&!sony?(drone?'100–800':'Düşük'):iso]];
 rows=[['Kayıt',(r===2?'HD':'4K')+' · '+fps+'p'],['Beyaz dengesi',wb],['ND tahmini',nd],['Premiere · 25p',('%'+(100*25/fps))],['Profil',sony?'S-Cinetone':drone?['D-Cinelike','Normal'][profile]:'Blackmagic'],['Format',sony?['140M · 10 bit','200M · 10 bit','100M · 8 bit'][r]:drone?'H.265':'HEVC']];
 tip=(sony&&r===1?'4K 50p ile görüş açın yaklaşık 75 mm eşdeğerine daralır. ':sony&&r===2?'100p için XAVC S HD kullan. Renk düzeltmesini hafif tut. ':'')+(dim?'Işık azsa ND filtresini çıkar. '+(r?'25p çekime dönerek daha fazla ışık al.':'Işık kaynağına göre beyaz dengesini kilitle.'):'Beyaz dengesini kilitle. ND gücünü histogram ve zebra ile doğrula.');
 }else if(drone){
 main=[['Diyafram','f/1.7'],['Enstantane',dim?'1/100':'1/500'],['ISO',dim?'100–800':'100']];
 rows=[['Dosya','RAW + JPEG'],['Beyaz dengesi',wb],['Netleme','AF · Dokun'],['Çekim',i===2?'AEB':'Tek kare']];
 tip='Sabit diyaframda önce enstantaneyi ışığa göre değiştir. Hareket bulanıklığını kontrol et.';
 }else{
 main=[['Diyafram',f],[still?'Enstantane':'Min. hız',still?'Oto':'1/'+minimum],['ISO',still?'100':'Otomatik']];
 rows=[['Çekim modu','A · Diyafram önceliği'],['Netleme',focus],['Beyaz dengesi','Otomatik'],['Dosya biçimi','RAW'],[still?'Zamanlayıcı':'ISO sınırı',still?'2 sn':'6400'],['Ölçüm','Çoklu']];
 if(still)tip='Tripodu sabitle. Deklanşör titreşimini önlemek için 2 sn zamanlayıcı kullan. '+exposure;
 else if(dim)tip='ISO üst sınıra ulaşınca makine minimum hızın altına inebilir. '+exposure;
 }
 if(drone)tip=(night?'Gece görüşü ve sensörler sınırlıdır. ':'')+(w?.gust>=30?'Kuvvetli hamle tahmini. ':'')+'Uçuş izinlerini ve sahadaki rüzgârı kontrol et. '+tip;
 return {main,rows,tip}
}



