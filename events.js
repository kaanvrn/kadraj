'use strict';
function changePlace(p){
 place=p;write('place',p);s.light=-1;dialog.close();forecast()
}
function chooseTime(day,t){d=day;m=t;live=false;s.light=-1;render()}
function showPlaces(){
 modal('Konum seç',`<p>Türkiye · UTC+3</p>${btn('gps',ic('pin')+'Konumumu kullan','primary')}<div class="moves">${places.map((p,i)=>btn('placeAt:'+i,esc(p.name))).join('')}</div>
 <form id="search"><input required minlength="2" placeholder="İl veya ilçe ara" aria-label="Konum ara"><button class="outline">Ara</button></form><div id="found"></div>
 <form id="coords" class="stack"><input placeholder="Konum adı" aria-label="Konum adı" required maxlength="40"><input placeholder="Enlem, boylam (37.034, 27.430)" aria-label="Koordinatlar" required><button class="outline">Koordinatla kaydet</button></form><p>Hava tahminleri için seçilen koordinatlar Open-Meteo’ya gönderilir.</p>`)
}
function addPlace(name,lat,lon){
 if(!(lat>=35&&lat<=43&&lon>=25&&lon<=46)){ $('#found').textContent='Türkiye sınırları içinde bir koordinat gir.';return}
 const p={name,lat,lon};places=[p,...places.filter(q=>q.name!==name)];write('spots',places);changePlace(p)
}
let found=[];
function showWeather(){
 const w=weather();
 modal('Hava tahmini','<p>'+esc(place.name)+' · '+dateTR(d)+' · '+asTime(m)+'</p>'+(w?sheetRows([['Sıcaklık',w.temp+' °C'],['Rüzgâr · 10 m',w.wind+' km/sa'],['Hamle · 10 m',w.gust+' km/sa'],['Bulutluluk','%'+w.cloud],['Alçak / Orta / Yüksek',[w.low,w.mid,w.high].map(a=>'%'+a).join(' / ')],['Yağış olasılığı','%'+w.rain]])+'<p>Open-Meteo · '+new Date(wx.stamp).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})+' tarihinde alındı. Yüksekte rüzgâr farklı olabilir.</p>':'<p>Bu saat için hava tahmini alınamadı. Önümüzdeki 7 gün için internet bağlantısıyla tekrar dene. Gündüz varsayımı güneşli havadır.</p>')+btn('retry','Yenile','primary'))
}
function help(){
 if(s.cam===3){
  const {mm}=canonLens(s);
  modal('Canon PowerShot G7 X Mark II',
   '<p>'+glass[3]+'</p>'+
   (s.video?'<h3>Film · Manuel pozlama</h3><p>Mod tekerini film simgesine getir ve manuel film modunu seç. Video sistemini PAL yap. Film kalitesinde 1920 × 1080 seç. Normal çekimde 25p ve 1/50, iki kat yavaşlatmak için 50p ve 1/100 ile başla. Bu model 4K kaydetmez.</p>':
   '<h3>Fotoğraf · Av</h3><p>Mod tekerini Av konumuna getir. Objektif çevresindeki halkayla diyaframı seç. Yarım basarak enstantaneyi kontrol et. Hareket bulanıksa Tv modunda hedef hızı seç ve diyaframı makineye bırak.</p>')+
   '<h3>Zoom · '+mm+' mm eşdeğer</h3><p>24 mm geniş açıda f/1.8, 100 mm telede f/2.8 en açık değerdir. Önerilen seçeneği sahneyle değişir. 35 mm ara konumunda uygulanabilir bir başlangıç için f/2.8 veya daha kısık bir değer gösterilir.</p>'+
   '<h3>Dahili ND</h3><p>Çekim menüsündeki ND filtresi ışığı üç stop azaltır. Parlak havada enstantaneyi sabit tutmak için aç. Işık azalınca kapat. Pozlamayı ekranda doğrula.</p>'+btn('sim','Pozlamayı dene','primary'));
  return
 }
 modal('Ayar rehberi',`<p>${cams[s.cam]} · ${glass[s.cam]}</p>${s.cam===0?s.video?'<h3>PAL · Manuel video</h3><p>Film modunda M seç. Çekim › Görüntü Kalitesi › Film Ayarları bölümünden kare hızını seç. 25p ve 50p için XAVC S 4K, 100p için XAVC S HD kullan. Görüntü profilini S-Cinetone olarak doğrula. Her profili Kamera Ayarı Hafızası üzerinden sırasıyla 1, 2 ve 3’e kaydet.</p>':'<h3>Diyafram önceliği</h3><p>Mod tekerini A konumuna getir. ISO AUTO için üst sınırı ve ISO AUTO Min. SS değerini ayarla. Portrede yüz ve göz algılamayı İnsan olarak seç.</p><p>f/1.2 arka planı iyice yumuşatır. Yakın portrede f/2.8 iki gözü net tutmayı kolaylaştırır. f/8 manzarada daha geniş bir alanı net gösterir.</p>':s.cam===1?'<p>DJI Fly içinde Pro modunu aç. Diyafram sabit. Netliği ve histogramı kontrol et. Çekim öncesinde beyaz dengesini kilitle.</p>':s.app&&s.video?'<p>Blackmagic Camera içinde 1× lensi seç. FPS ve shutter alanlarını kontrol et. Otomatik beyaz dengesini kilitle.</p>':'<p>Kamera uygulamasında netlemek istediğin noktaya basılı tut. AE/AF kilidi görününce güneş simgesini kaydırarak parlaklığı değiştir.</p>'}
 <h3>Işık yönü</h3><p>Güneşi modelinin arkasına alırsan yüzü gölgede kalır. Pozlamayı yüzünden ölç ve parlak alanları denetle. Yandan gelen ışık dokuyu belirginleştirir.</p>
 <h3>ND filtresi</h3><p>ND8 üç stop, ND64 altı stop ışık keser. Öneriler yaklaşık değerlerdir. Videoda önce kare hızını ve enstantaneyi seç. Parlak alanlar taşıyorsa ND gücünü artır. Az ışıkta filtreyi çıkar.</p>${btn('sim','Pozlamayı dene','primary')}`)
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-do]');if(!el)return;
 const [act,a,b]=el.dataset.do.split(':');
 switch(act){
 case 'close':dialog.close();return;
 case 'set':s[a]=+b;if(a==='cam'||a==='app')s.rate=0;break;
 case 'light':modal('Işık koşulu',['Otomatik · '+lights[suggested()],...lights].map((n,i)=>btn('pick:'+(i-1),n,'choice '+(s.light===i-1?'on':''))).join(''));return;
 case 'pick':s.light=+a;dialog.close();break;
 case 'place':showPlaces();return;
 case 'placeAt':changePlace(places[a]);return;
 case 'gps':{
 const out=$('#found');out.textContent='Konum bekleniyor…';
 if(!navigator.geolocation){out.textContent='Bu cihazda konum desteği yok.';return}
 navigator.geolocation.getCurrentPosition(pos=>{if(out.isConnected&&dialog.open)addPlace('Konumum',+pos.coords.latitude.toFixed(4),+pos.coords.longitude.toFixed(4))},()=>out.textContent='Konum alınamadı. Elle seçebilirsin.',{timeout:10000});return}
 case 'found':{const p=found[a];addPlace(p.name+(p.admin1&&p.admin1!==p.name?', '+p.admin1:''),p.latitude,p.longitude);return}
 case 'date':modal('Tarih ve saat',`<form class="stack" id="dateForm"><label>Tarih<input type="date" value="${d}" min="2000-01-01" max="2099-12-31" required></label><label>Türkiye saati<input type="time" value="${asTime(m)}" required></label><button class="primary">Uygula</button>${btn('now','Şimdiye dön','outline')}</form>`);return;
 case 'now':now();s.light=-1;dialog.close();forecast();return;
 case 'sun':chooseTime(d,sunlight(d,place)[a]);return;
 case 'when':chooseTime(a,+b);location.hash='cekim';return;
 case 'weather':showWeather();return;
 case 'retry':dialog.close();forecast(true);return;
 case 'solar':solarSheet();return;
 case 'compass':compass();return;
 case 'orient':case 'ar':compass();startSensors(act==='ar');return;
 case 'help':help();return;
 case 'sim':simulation();return;
 case 'settings':modal('Ayarlar',`<p>${esc(place.name)} · Türkiye saati</p>${btn('place','Konumu değiştir','choice')+btn('date','Tarih ve saat','choice')+btn('solar','Güneş saatleri','choice')+btn('flight','Kalkış kontrolü','choice')+btn('share','Uygulamayı paylaş','choice')}<h3>Çevrimdışı kullanım</h3><p>${navigator.serviceWorker?.controller?'Uygulama önbellekten çalışabilir.':'HTTPS üzerinden ilk yükleme tamamlandıktan sonra sayfayı yenile.'} iPhone’da Safari paylaş menüsünden Ana Ekrana Ekle seçeneğini kullan. Kayıtların yalnızca bu tarayıcıda tutulur.</p><small>Kapak ve sahne görselleri temsilidir. Konumla değişmez. Tahminler Open-Meteo’dan alınır.</small>`);return;
 case 'share':try{const url=location.href.split('#')[0];if(navigator.share)await navigator.share({title:'Kadraj',url});else{await navigator.clipboard.writeText(url);el.textContent='Bağlantı kopyalandı'}}catch{el.textContent='Paylaşım tamamlanmadı'}return;
 case 'save':modal('Ayarları kaydet',`<form id="save" class="stack"><label>Kayıt adı<input required maxlength="60" value="${subjects[s.scene]} · ${lights[light()]}"></label><button class="primary">Kaydet</button></form>`);return;
 case 'load':s={...saved[a]};delete s.name;location.hash='cekim';break;
 case 'delete':case 'remove':modal('Kaldırılsın mı?',`<p>${esc(act==='delete'?shots()[a].t:saved[a].name)}</p>${btn('yes:'+act+':'+a,'Kaldır','primary')} ${btn('close','Vazgeç','outline')}`);return;
 case 'yes':if(a==='delete'){shots().splice(+b,1);write('lists',lists)}else{saved.splice(+b,1);write('saved',saved)}dialog.close();break;
 case 'rig':rig=+a;move=rig===2?0:2;lessonTime=0;break;
 case 'move':move=+a;lessonTime=0;render();if(window.innerWidth<=940) $('.lesson').scrollIntoView({block:'start'});return;
 case 'playLesson':lessonPause=!lessonPause;el.textContent=lessonPause?'Oynat':'Duraklat';startLesson();return;
 case 'speed':lessonRate=lessonRate===1?.5:1;el.textContent=lessonRate===1?'1×':'0,5×';return;
 case 'addmove':shots().push({t:['Mini 3 Pro','RS 2','Mini 3 Pro'][rig]+' · '+lesson()[0],done:false});write('lists',lists);note('Çekim listene eklendi');return;
 case 'flight':modal('Kalkış öncesi',`<p>${weather()?'10 m rüzgârı '+weather().wind+' km/sa · Hamle '+weather().gust+' km/sa':'Hava tahmini yok'}</p>`+['Uçuş bölgesi ve izinler kontrol edildi','Rüzgâr, yağış ve görüş uygun','Pervaneler, pil ve kart kontrol edildi','Kalkış noktası kaydedildi ve RTH yüksekliği uygun','Rota açık, araç görüş hattında'].map(t=>'<label class="choice"><input type="checkbox">'+t+'</label>').join('')+'<p>Mini 3 Pro’da yan sensör yok. Bu liste uçuş onayı vermez.</p>');return;
 }
 write('prefs',s);render()
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,[a,b]=Array.from(f.querySelectorAll('input')).map(x=>x.value.trim());if(!a)return;
 switch(f.id){
 case 'save':saved.unshift({...s,light:light(),name:a});write('saved',saved);note('Listem bölümüne kaydedildi');break;
 case 'newShot':shots().push({t:a,done:false});write('lists',lists);break;
 case 'coords':addPlace(a,...b.split(',').map(Number));return;
 case 'dateForm':chooseTime(a,minute(b));break;
 case 'search':{
 const out=$('#found');out.textContent='Aranıyor…';
 try{const q=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=8&language=tr&countryCode=TR&name='+encodeURIComponent(a),{signal:AbortSignal.timeout(8000)});found=(await q.json()).results||[];out.innerHTML=found.map((p,i)=>btn('found:'+i,esc(p.name+' · '+(p.admin1||'TR')),'choice')).join('')||'Sonuç bulunamadı.'}catch{out.textContent='Bağlantı kurulamadı. Koordinatla ekleyebilirsin.'}return}
 }
 dialog.close();render()
});
document.addEventListener('change',e=>{
 let t=e.target;
 if(t.dataset.index!=null){shots()[t.dataset.index].done=t.checked;write('lists',lists);render()}
 if(t.id==='scrub')chooseTime(d,+t.value)
});
document.addEventListener('input',e=>{
 if(e.target.id==='timeline'){lessonTime=+e.target.value;lessonPause=true;$('[data-do="playLesson"]').textContent='Oynat';startLesson();return}
 if(e.target.closest('.range'))adjust();
 if(e.target.id==='scrub'){const t=e.target;live=false;m=+t.value;s.light=-1;const tmp=document.createElement('div');tmp.innerHTML=hero();for(const sel of ['.plot svg','.place'])$(sel).replaceWith(tmp.querySelector(sel));$('#clock b').textContent=asTime(m);t.setAttribute('aria-valuetext',asTime(m))}
});
dialog.addEventListener('close',stopSensors);
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
window.addEventListener('online',()=>forecast(true));
setInterval(()=>{if(live&&!dialog.open&&view<2&&!document.activeElement.matches('input')&&m!==minute(localNow().slice(11))){now();if(!wx||Date.now()-wx.stamp>1800000)forecast();else render()}},10000);
forecast();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
