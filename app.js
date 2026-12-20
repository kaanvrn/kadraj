function planner(){
 return `<section class="card"><div class="spread"><h2>${ic('calendar')}7 günlük ışık planı</h2>${btn('solar','Saat aralıkları','outline')}</div><p>Bir zaman seçerek çekim ayarlarını o ışıkta açabilirsin. Saatler Türkiye saatidir.</p>
 ${Array.from({length:7},(_,i)=>{const day=addDay(localNow().slice(0,10),i),a=sunlight(day,place);
 return `<div class="pland"><strong>${dateTR(day,true)}</strong>${[1,4,6].map((idx,j)=>{
 const t=a[idx],w=weather(day,t);
 return btn('when:'+day+':'+t,`<small>${['Sabah altın','Akşam altın','Mavi saat'][j]}</small><b>${asTime(t)} – ${asTime(a[idx+[2,2,1][j]])}</b><small>${w?'Bulut %'+w.cloud+' · '+w.wind+' km/sa':'Tahmin yok'}</small>`,'window')}).join('')}</div>`}).join('')}
 </section>`
}
const moves=[
 ['İleri yaklaşma','Sağ çubuğu ileri it. Hızı sabitle ve konuya mesafe bırak.','Kısa adımlarla yaklaş. Dirseklerini gövdende tut, dizlerinle adım titreşimini em.','push',0,0,0,-1],
 ['Geri çekilme','Arka hattı kontrol et. Sağ çubuğu geri alarak çevreyi kadraja kat.','Yolu bir yardımcıyla kontrol et. Geri adımlarını kısa tut.','pull',0,0,0,1],
 ['Orbit','Sağ çubuk sağa, sol çubuk sola. Konu kenara kayarsa dönüş hızını küçük dokunuşlarla düzelt. Yan sensör yok.','Merkeze bakarak bir yay çiz. Konuya uzaklığını ve yürüyüş hızını koru.','orbit',-.7,0,.87,0],
 ['Yana kayma','Sağ çubuğu sağa it. Burnu sabit tut. Yanda sensör olmadığı için tüm hattı önceden kontrol et.','Omuzlarını karşıya dönük tut, yana ilerle. Yakın bir ön plan derinliği belirginleştirir.','slide',0,0,1,0],
 ['Yükselme','Üstünün açık olduğunu doğrula. Sol çubuğu yukarı it. Gimbal eğimini koru.','Dizlerini bükerek başla. Kameranın açısını sabit tutup yavaşça doğrul.','rise',0,-1,0,0],
 ['Açılma','Öndeki silueti kadrajın dışına taşımak için sağa kay. Engelin yanına yaklaşma.','Bir sütunun gerisinden çık. Netliği önce uzaktaki konuya kilitle.','reveal',0,0,1,0],
 ['Takip','Konuyla paralel ve güvenli bir hatta ilerle. Sağ çubukla yan hızı eşleştir. Yan sensör yok.','Konunun yanında aynı tempoda ilerle. Hareket yönünde boşluk bırak.','follow',0,0,1,0],
 ['Tepeden geçiş','Gimbali −90° eğ. Açık ve boş bir alan üzerinde sağ çubuğu ileri it.','Tepeden kadrajı sabitle. Masadaki ürünün üzerinde düz bir çizgide ilerle.','over',0,0,0,-1],
 ['Aşağı eğme','Çubuklar ortada. Sol üstteki gimbal tekeriyle ufuktan zemine doğru yavaşça eğ.','Yerinde dur. Joystick ile kamerayı yavaşça aşağı eğ. Başlangıç ve bitişte hızı azalt.','tilt',0,0,0,0],
 ['Çapraz açılış','Arka ve üst hattı kontrol et. Sol çubuğu yukarı, sağ çubuğu geri çek. Konuyu kadrajda tutmak için eğimi düzelt.','Kamerayı konudan uzaklaştırırken aşağıdan göğüs hizasına doğru kaldır.','diagonal',0,-.8,0,.85]
];
const smart=[
 ['Spotlight 2.0','FocusTrack','Konuyu kutuya al ve Spotlight seç. Uçuşu sen yönetirken kamera konuyu izler. Örnekte sağa kayıyorsun.','spot'],
 ['ActiveTrack · Trace','FocusTrack','Konuyu seç. ActiveTrack içinde Trace ile sabit mesafeden takip et. Rota ve çevreyi gözle.','trace'],
 ['ActiveTrack · Parallel','FocusTrack','Konuya paralel ilerler. Bu modda engel algılamaya güvenme. Yan hattın bütünü açık olmalı.','follow'],
 ['POI 3.0','FocusTrack','Konuyu işaretle. POI ile dönüş yönünü ve hızını ayarla. Dairenin tamamı boş olmalı.','circle'],
 ['Dronie','QuickShots','Kamera konuyu izlerken drone geriye ve yukarı açılır. Arka ve üst hattı kontrol et.','diagonal'],
 ['Rocket','QuickShots','Drone yükselirken kamera aşağı bakar. Üstünü kontrol et.','rocket'],
 ['Circle','QuickShots','Konu etrafında sabit mesafeli bir tur çeker. Yanda sensör yok.','circle'],
 ['Helix','QuickShots','Konu çevresinde yükselerek genişleyen bir spiral çizer. En dış halkayı da kontrol et.','helix'],
 ['Boomerang','QuickShots','Eliptik bir rotada uzaklaşırken yükselir, dönerken alçalır. Geniş ve boş alan gerekir.','oval'],
 ['Asteroid','QuickShots','Geri ve yukarı çıkar, ardından panoramik görüntüler toplar. Şemada çıkış bölümü gösterilir.','diagonal'],
 ['MasterShots','MasterShots','Konuyu seç ve önizlenen alanı denetle. Birkaç planı otomatik birleştirir. Şema örnek bir planı gösterir.','orbit']
];
let rig=0,move=2,lessonFrame=0,lessonTime=0,lessonPause=false,lessonRate=1;
function lesson(){return (rig===2?smart:moves)[move]}
function flightPose(kind,p){
 const theta=kind==='orbit'?2.36*(p-.5):Math.PI*2*p;
 const radius=kind==='helix'?42+46*p:82;
 let x=200,y=186-119*p,tx=200,ty=37,angle=0,look=0;
 switch(kind){
 case 'pull':y=67+119*p;break;
 case 'orbit':case 'circle':case 'helix':case 'oval':
 tx=200;ty=110;x=tx+(kind==='oval'?145:radius)*Math.sin(theta);y=ty+radius*Math.cos(theta);break;
 case 'spot':case 'slide':case 'follow':case 'reveal':
 x=54+292*p;y=171;ty=53;tx=kind==='follow'?x:kind==='reveal'?304:200;break;
 case 'over':y=192-164*p;ty=110;look=90;break;
 case 'trace':x=tx=186;y=188-92*p;ty=y-65;break;
 case 'rise':case 'rocket':case 'tilt':case 'diagonal':
 x=kind==='diagonal'?245-184*p:kind==='rocket'?260:90;
 y=kind==='tilt'?48:147-112*p;tx=kind==='rocket'?260:310;ty=177;
 look=kind==='tilt'?85*p:kind==='rocket'?90:kind==='rise'?8:Math.atan2(ty-y,tx-x)*180/Math.PI;break;
 }
 if(['orbit','circle','helix','oval','spot'].includes(kind))angle=Math.atan2(tx-x,y-ty)*180/Math.PI;
 return {x,y,tx,ty,angle,look}
}
function sceneSVG(kind){
 const side=['rise','rocket','tilt','diagonal'].includes(kind),track=['trace','follow'].includes(kind);
 const route=Array.from({length:81},(_,i)=>{const pt=flightPose(kind,i/80);return pt.x+','+pt.y}).join(' ');
 const terrain=side?`<rect width="400" height="220" fill="url(#skyM)"/><circle cx="233" cy="99" r="23" fill="#ffd48c"/>
 <path fill="#726577" d="M0 113L39 77 81 108 115 102 172 129 207 122 246 131 352 87 400 116V166H0Z"/>
 <path fill="#34425a" d="M0 95L43 113 99 117 167 143 248 138 329 124 400 93V170H0Z"/>
 <path fill="#204557" d="M0 150H400V220H0Z"/><path fill="#182e37" d="M230 192Q289 163 331 177L400 158V220H195Z"/>`:
 `<rect width="400" height="220" fill="url(#seaM)"/><path d="M-7 0Q95 88 20 163L42 220H-8M400 24Q320 94 385 168L345 225H402" fill="#294940" stroke="#998874" stroke-width="6"/>
 ${Array.from({length:30},(_,i)=>`<path d="M${40+i*83%320} ${i*37%220}q6 -2 14 0" stroke="#a7dbdd33" fill="none"/>`).join('')}
 ${kind==='reveal'?'<path d="M15 100L190 95 148 125 0 143" fill="#506841" stroke="#bfa77b" stroke-width="4"/>':''}`;
 return `<svg class="flightMap" viewBox="0 0 400 220" role="img" aria-label="${lesson()[0]} hareketi, ${side?'yandan':'üstten'} görünüm">
 <defs><linearGradient id="skyM" x2="0" y2="1"><stop stop-color="#264772"/><stop offset=".63" stop-color="#ffac69"/></linearGradient><linearGradient id="seaM" x2=".8" y2="1"><stop stop-color="#153143"/><stop offset="1" stop-color="#22626c"/></linearGradient></defs>
 ${terrain}<g id="mSubject">${track?`<g transform="rotate(${kind==='trace'?0:90})"><path d="M-7 9V-6L0-20 7-6V9Z" fill="#fff6db"/><rect x="-4" y="-7" width="8" height="12" fill="#297899"/><path d="M-5 10L-9 27M5 10L9 27" stroke="#bbd9ed" opacity=".55"/></g>`:side?'<path fill="#e5dfd3" d="M-9 0L-5-29H5L9 0Z"/><path d="M-6-27H6V-36H-6Z" fill="#ffce70"/><path d="M-10-36L0-44 10-36Z" fill="#b7533b"/>':'<path d="M-27 4L-13-21 13-18 24 5 10 19-14 19Z" fill="#bda37a"/><circle r="15" fill="#54715b"/><circle r="10" fill="#ece6db"/><circle r="6" fill="#b74c32"/>'}
 <circle r="25" stroke="#9ce1ff" stroke-opacity=".65" fill="none" stroke-dasharray="3 4"/></g>
 <polyline points="${route}" fill="none" stroke="#ffde95" stroke-width="1.7" stroke-dasharray="4 5"/>
 <g id="mRig"><g id="mCone"><path fill="#ffda6d42" stroke="#ffd5748c" d="M0 0L-33 -83Q0 -96 33 -83Z"/></g>
 ${rig===1?'<rect x="-12" y="-7" width="24" height="15" rx="3" fill="#ffbd62"/><path d="M-5-7V-13H5V-7M0 8V17" stroke="#ffe4b2" stroke-width="5"/>':side?'<path d="M-17-5L0 3 17-5M-22-6H-11M11-6H22" stroke="#fff3d1" stroke-width="3"/><rect width="20" height="10" x="-10" y="-4" rx="4" fill="#ffb743"/>':`<path d="M-11-11L11 11M11-11L-11 11" stroke="#ffd388" stroke-width="4"/>${[-11,11].flatMap(x=>[-11,11].map(y=>`<circle cx="${x}" cy="${y}" r="6.5" fill="#152431bc" stroke="#ffe8c0" stroke-width="1.5"/>`)).join('')}<rect x="-6" y="-12" width="12" height="23" rx="4" fill="#ffb743"/><circle cy="-9" r="3" fill="#1a293b"/>`}</g>
 <text x="12" y="19" fill="white" font-size="13" style="paint-order:stroke;stroke:#142438;stroke-width:3px">${side?'Yandan':'Üstten'} · ${rig===1?'RS 2':rig===2?'Otomatik':'Mod 2'}</text></svg>`
}
function sticks(){
 return `<div class="sticks">${['Sol çubuk','Sağ çubuk'].map((t,j)=>`<div><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="#0e1014" stroke="#434851" stroke-width="3"/><circle cx="50" cy="50" r="33" stroke="#525860" stroke-dasharray="1 5" fill="none"/><path d="M10 50H90M50 10V90" stroke="#6d7180"/><g id="stick${j}"><circle r="15" fill="#f5ad4f" stroke="#211d16" stroke-width="2"/><circle r="9" stroke="#ffdf9f" fill="#564336"/></g></svg><div>${t}<b id="cmd${j}"></b></div></div>`).join('')}</div>`
}
function motionPage(){
 const list=rig===2?smart:moves,l=lesson(),kind=l[3];
 const help=rig===2?(l[1]==='FocusTrack'?'DJI Fly’da konuyu ekranda işaretle. 4K 50p yerine 25p kullan. ND filtre ve geniş açı aparatıyla FocusTrack kullanılamayabilir.':'DJI Fly’da çekim modundan '+l[1]+' seç. Konuyu belirle, önizlenen rotayı ve dönüş yolunu kontrol et.'):rig===1?'Kamerayı dengele. Hareketten önce eksen kilitlerini ve motor ayarlarını kontrol et.':'DJI Mod 2 · Çubuk yönleri temsilidir. Mesafe ve hızı uçuş alanına göre ayarla.';
 return `<div class="columns lab"><section class="card"><h2>${ic('play')}Kamera hareketleri</h2>
 <div class="group rigTabs">${['Mini 3 Pro','DJI RS 2','Akıllı modlar'].map((a,j)=>btn('rig:'+j,a,rig===j?'on':'')).join('')}</div>
 <div class="moves">${list.map(([t],j)=>btn('move:'+j,t,move===j?'on':'')).join('')}</div>
 <div class="deskNote"><p>${help}</p>${rig!==1?btn('flight','Kalkış kontrolü','outline'):''}</div></section>
 <section class="card lesson"><div class="spread"><h2>${l[0]}</h2>${btn('addmove',ic('plus',17)+'Listeye ekle','outline')}</div>
 ${sceneSVG(kind)}
 <div class="lessonControls">${btn('playLesson',lessonPause?'Oynat':'Duraklat','outline')}<input type="range" id="timeline" min="0" max="1400" value="${lessonTime}" aria-label="Hareket zamanı">${btn('speed',lessonRate===1?'1×':'0,5×','outline')}</div>
 <div class="spread stage"><b id="stage"></b><small id="elapsed"></small></div>
 ${rig===0?sticks():''}<p>${rig===2?l[1]+' · '+l[2]:l[rig+1]}</p>
 <div class="mobileNote"><small>${help}</small>${rig!==1?btn('flight','Kalkış kontrolü','outline'):''}</div>
 ${rig!==1?'<small>Mini 3 Pro’da yan sensör yok. Çevreyi gözle ve gerektiğinde uçuşu durdur.</small>':''}</section></div>`
}
function paintMotion(){
 const l=lesson(),k=l[3],u=Math.max(0,Math.min(1,(lessonTime-300)/800));
 // Constant cruise with smooth acceleration / deceleration.
 const ease=x=>x<.15?x*x/.3:x-.075;
 const p=u<.5?ease(u)/.85:1-ease(1-u)/.85;
 const speed=Math.min(1,u/.15,(1-u)/.15);
 const {x,y,tx,ty,angle,look}=flightPose(k,p);
 $('#mSubject').setAttribute('transform',`translate(${tx} ${ty})`);
 $('#mRig').setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
 const side=['rise','rocket','diagonal','tilt'].includes(k);
 $('#mCone').setAttribute('transform',side?'rotate('+(90+look)+')':k==='over'?'scale(.01)':'');
 $('#stage').textContent=lessonTime<300?'Başlangıç · Sabit':lessonTime>=1100?'Bitiş · Sabit':k==='tilt'?'Gimbal · −'+round(look)+'°':rig===2?l[1]:l[0];
 $('#elapsed').textContent=(lessonTime/100).toFixed(1)+' / 14 sn';
 $('#timeline').value=round(lessonTime);
 if(rig===0)for(let j=0;j<2;j++){
  const dx=l[4+j*2]*speed,dy=l[5+j*2]*speed;
  $('#stick'+j).setAttribute('transform',`translate(${50+dx*27} ${50+dy*27})`);
  $('#cmd'+j).textContent=dx<0?'Sola dön':dx>0?'Sağa':dy<0?(j?'İleri':'Yüksel'):dy>0?(j?'Geri':'Alçal'):'Merkez';
 }
}
function startLesson(){
 cancelAnimationFrame(lessonFrame);
 if(view!==2)return;
 paintMotion();
 if(lessonPause)return;
 let last=0;
 function frame(t){
  if(view!==2||lessonPause)return;
  if(last)lessonTime=(lessonTime+Math.min(80,t-last)*lessonRate/10)%1400;
  last=t;paintMotion();lessonFrame=requestAnimationFrame(frame)
 }
 lessonFrame=requestAnimationFrame(frame)
}
const key=()=>place.lat+','+place.lon+'|'+d;
function shots(){
 return lists[key()]??=[place.name.includes('Bodrum')?'Marina · Geniş açılış':'Genel plan · Açılış','Sokak · Yana kayma','Detay · Dokular','Portre · Çevresiyle birlikte','Gün batımı · Kapanış'].map(t=>({t,done:false}))
}
function listPage(){
 let items=shots(),count=items.filter(t=>t.done).length;
 return `<div class="columns"><section class="card"><div class="spread"><h2>${ic('list')}Çekim listem</h2>${count} / ${items.length}</div>
 ${btn('place',ic('pin',16)+esc(place.name)+ic('down',16),'outline spaced')}<progress value="${count}" max="${items.length||1}"></progress>
 ${items.map((o,j)=>`<div class="shot"><label><input type="checkbox" data-index="${j}" ${o.done?'checked':''}><span>${esc(o.t)}</span></label>${btn('delete:'+j,ic('close',17),'plain','Planı kaldır')}</div>`).join('')}
 <form id="newShot"><input autocomplete="off" aria-label="Plan adı" placeholder="Yeni plan ekle" required maxlength="120"><button class="primary">Ekle</button></form></section>
 <section class="card"><h2>${ic('save')}Kayıtlı ayarlar</h2>${saved.length?saved.map((o,j)=>`<div class="shot"><button class="preset" data-do="load:${j}"><b>${esc(o.name)}</b><small>${cams[o.cam]} · ${o.video?'Video':'Fotoğraf'} · ${lights[o.light]}</small></button>${btn('remove:'+j,ic('close',17),'plain','Kaydı kaldır')}</div>`).join(''):'<p>Çekim ekranında kaydettiğin ayarları buradan tekrar açabilirsin.</p>'}</section></div>`
}
function modal(title,html){
 stopSensors();$('#sheetBody').innerHTML=`<div class="spread"><h2>${title}</h2>${btn('close',ic('close'),'plain','Kapat')}</div>${html}`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function sheetRows(rows){return '<div class="rows">'+rows.map(([a,b])=>`<div class="spread"><span>${a}</span><b>${b}</b></div>`).join('')+'</div>'}
function solarSheet(){
 const a=sunlight(d,place),{alt,az}=solar(d,m,place);
 modal('Güneş yolu',`<p>${esc(place.name)} · ${dateTR(d)} · ${asTime(m)}</p>`+sheetRows([['Sabah mavi saat',0,1],['Sabah altın saat',1,3],['Gün doğumu',2],['Akşam altın saat',4,6],['Gün batımı',5],['Akşam mavi saat',6,7]].map(([k,u,v])=>[k,asTime(a[u])+(v?' – '+asTime(a[v]):'')]).concat([['Yön',round(az)+'° · '+dirs[round(az/45)%8]],['Yükseklik',round(alt)+'°']]))+'<p>Altın saat −4° ile +6°, mavi saat −6° ile −4° arasındadır. Yerel tepeler görünür doğuş ve batış zamanını etkiler.</p>'+btn('compass','Pusulayı aç','primary'))
}
let sensorHandler=null,stream=null;
function stopSensors(){
 if(sensorHandler){for(const ev of ['deviceorientation','deviceorientationabsolute'])window.removeEventListener(ev,sensorHandler);sensorHandler=null}
 stream?.getTracks().forEach(t=>t.stop());stream=null
}
function compass(){
 const {az,alt}=solar(d,m,place),ev=sunlight(d,place);
 modal('Güneş pusulası',`<p>${dateTR(d)} · ${asTime(m)} · ${esc(place.name)}</p>
 <div class="dialbox"><div class="dial"><b>K</b><b>D</b><b>G</b><b>B</b><span style="transform:rotate(${az}deg)"></span>${[2,5].map(k=>`<i style="transform:rotate(${solar(d,ev[k],place).az}deg)"></i>`).join('')}</div></div>
 <p>${round(az)}° · ${dirs[round(az/45)%8]} · ${round(alt)}° ${alt<0?'(ufkun altında)':''}</p>
 <small id="heading">Kuzey üstte. Noktalar doğuş ve batış yönlerini gösterir.</small><br><br>${btn('orient','Canlı pusula','primary')} ${btn('ar','Kamera görünümü','outline')}`)
}
async function startSensors(ar){
 stopSensors();
 const status=$('#heading');
 try{
 if(!window.DeviceOrientationEvent)throw Error();
 if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
 if(ar){
 const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
 if(!status.isConnected||!dialog.open){st.getTracks().forEach(x=>x.stop());return}
 stream=st;$('.dialbox').innerHTML='<video muted autoplay playsinline></video><div class="overlay"></div>';
 $('video').srcObject=stream;await $('video').play()
 }
 status.textContent='Yön sensörü bekleniyor. '+(ar?'Telefonu dik tut.':'Telefonu yere paralel tut.');
 const {az,alt}=solar(d,m,place);
 sensorHandler=e=>{
 let h=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);
 if(h==null)return;
 if(!ar){$('.dial').style.transform='rotate('+-h+'deg)';status.textContent='Telefon yönü '+round(h)+'° · Yaklaşık ölçüm';return}
 let delta=(az-h+540)%360-180;
 const overlay=$('.overlay');
 overlay.innerHTML=Array.from({length:49},(_,j)=>{const pt=solar(d,j*30,place),x=(pt.az-h+540)%360-180;
 return Math.abs(x)<32&&pt.alt>=0?`<i style="left:${50+x*1.67}%;top:${50-(pt.alt-(e.beta-90))*1.25}%"></i>`:''}).join('');
 status.textContent='Yaklaşık güneş izi · '+(Math.abs(delta)<4?'Yön hizalı':round(Math.abs(delta))+'° '+(delta<0?'sola':'sağa')+' çevir')+' · '+(alt<0?'Güneş ufkun altında.':'Güneşe doğrudan bakma.')
 };
 for(const ev of ['deviceorientation','deviceorientationabsolute'])window.addEventListener(ev,sensorHandler);
 setTimeout(()=>{if(status.isConnected&&status.textContent.startsWith('Yön sensörü'))status.textContent='Yön bilgisi alınamadı. Sabit pusulayı kullan.'},4500)
 }catch{stopSensors();status.textContent='Sensöre veya kameraya erişilemedi. HTTPS ve cihaz izinlerini kontrol et.'}
}
function simulation(){
 const canon=s.cam===3,lens=canon?canonLens(s):null;
 const ranges=canon?[['Diyafram',lens.max,11,2.8],['Enstantane',s.video?8:1,2000,250],['ISO',125,s.video?3200:12800,125],['Dahili ND',0,3,0]]:[['Diyafram',1.2,16,2.8],['Enstantane',1,8000,250],['ISO',100,12800,100],['ND',0,10,0]];
 modal('Pozlama simülatörü',`<p>${canon?'Canon G7 X II · '+lens.mm+' mm eşdeğer':'50 mm'} · Örnek sahne · Sabit ortam ışığı</p><div class="sim"><div class="thumb t${s.scene}"></div><strong id="ev"></strong></div>
 ${ranges.map(([a,b,c,k],j)=>`<label class="range">${a}<b></b><input type="range" min="${j===3?0:Math.log2(b)}" max="${j===3?c:Math.log2(c)}" value="${j===3?0:Math.log2(k)}" step="${j===3?(canon?3:1):'any'}"></label>`).join('')}<p>Parlaklık değişimi temsilidir. Net alan derinliği, hareket ve gürültü simüle edilmez.</p>`);adjust()
}
function adjust(){
 const [a,t,i,n]=$all('.range input').map((e,j)=>j===3?+e.value:2**e.value);
 const ev=Math.log2((i/(s.cam===3?125:100))*(250/t)*(2.8/a)**2)-n;
 $all('.range b').forEach((b,j)=>b.textContent=['f/'+a.toFixed(1),'1/'+round(t),round(i),n?n+' stop':'Yok'][j]);$('#ev').textContent=(ev>0?'+':'')+ev.toFixed(1)+' EV';$('.sim .thumb').style.filter='brightness('+Math.pow(2,ev*.48)+')'
}

