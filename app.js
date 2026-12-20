function planner(){
 return `<section class="card"><div class="spread"><h2>${ic('calendar')}7 günlük ışık planı</h2>${btn('solar','Saat aralıkları','outline')}</div><p>Bir zaman seçerek çekim ayarlarını o ışıkta açabilirsin. Saatler Türkiye saatidir.</p>
 ${Array.from({length:7},(_,i)=>{const day=addDay(localNow().slice(0,10),i),a=sunlight(day,place);
 return `<div class="pland"><strong>${dateTR(day,true)}</strong>${[1,4,6].map((idx,j)=>{
 const t=a[idx],w=weather(day,t);
 return btn('when:'+day+':'+t,`<small>${['Sabah altın','Akşam altın','Mavi saat'][j]}</small><b>${asTime(t)} – ${asTime(a[idx+[2,2,1][j]])}</b><small>${w?'Bulut %'+w.cloud+' · '+w.wind+' km/sa':'Tahmin yok'}</small>`,'window')}).join('')}</div>`}).join('')}
 </section>`
}
const moves=[
 ['İleri yaklaşma','Konuyu ortala. Sağ çubuğu yumuşakça ileri it.','Dizlerini hafif kır, kısa adımlarla konuya yaklaş.','0,145;0,45'],
 ['Geri çekilme','Arkandaki hattı önceden kontrol et. Sağ çubuğu yavaşça geri çek.','Geri yürümek yerine kontrol edilmiş bir yolda ileri çekip uygun planda görüntüyü ters çevir.','0,45;0,145'],
 ['Orbit','Yan sensör yok. Açık alanda sağ çubuğu yana, sol çubuğu ters yöne hafifçe çevir.','Konuya sabit mesafede bir yay çiz. Gövdeni konuya dönük tut.','orbit'],
 ['Yana kayma','Açık bir hatta sağ çubuğu yana it. Ön plandaki nesnelerden uzak dur.','Kamerayı ileri dönük tut. Ön planda bir sütunla derinlik oluştur.','-125,80;125,80'],
 ['Yükselme','Üst hattın açık olduğunu kontrol et. Sol çubuğu yavaşça ileri it.','Çömelerek başla. Dizlerini yavaşça açarken kadrajı sabit tut.','-75,100;-75,-90'],
 ['Açılma','Engellere yaklaşmadan yana kayarak uzak manzarayı aç.','Duvarın yanından yavaşça çık. Netliği önceden konuna kilitle.','-110,80;20,80'],
 ['Takip','Güvenli bir mesafeden konuya paralel, sabit hızda ilerle.','Konuyla aynı tempoda yürü. Hareket yönünde boşluk bırak.','-115,95;115,95'],
 ['Tepeden geçiş','Gimbali −90° eğ. Açık ve boş alanın üzerinde sabit hızla ilerle.','Objektifi aşağı çevir. Masanın üstünde ürünü geçecek şekilde ilerle.','0,135;0,-125']
];
let rig=0,move=0;
function animation(){
 const md=moves[move][3],orbit=md==='orbit',side=move===4,track=move===6;
 const coords=md.split(';'),a=coords[0],b=coords[1];
 const anim=orbit?'<animateTransform attributeName="transform" type="rotate" values="-80;80;-80" dur="10s" repeatCount="indefinite"/>':`<animateTransform attributeName="transform" type="translate" values="${a};${a};${b};${b}" keyTimes="0;0.12;0.88;1" dur="6s" repeatCount="indefinite"/>`;
 return `<svg viewBox="-195 -164 390 336" class="anim" aria-label="${moves[move][0]} hareketi">
 <defs><pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#ffffff12"/></pattern></defs>
 <rect x="-195" y="-164" width="390" height="336" fill="url(#grid)"/>
 <path d="${orbit?'M-99 17A100 100 0 0 0 99 17':'M'+a+'L'+b}" stroke="#ffbf60" stroke-dasharray="4 5" fill="none"/>
 <g>${track?anim.replaceAll(',95',',0'):''}<circle r="15" fill="#abbfe0"/><circle r="22" fill="none" stroke="#abbfe088"/></g>
 ${move===5?'<path d="M-140 38H-28" stroke="#aaa" stroke-width="9"/>':''}
 <g>${anim}<g transform="${orbit?'translate(0 100)':side?'rotate(90)':''}">
 <path d="M0 -8L-33 -74H33Z" fill="#ffbf6038"/><rect x="-17" y="-10" width="34" height="22" rx="5" fill="#ffbd58"/><rect x="-8" y="-15" width="16" height="7" rx="2" fill="#ffbd58"/><circle r="4" fill="#191919"/></g></g></svg>`
}
function motionPage(){
 return `<div class="columns"><section class="card"><h2>${ic('play')}Kamera hareketleri</h2><br>${['Mini 3 Pro','DJI RS 2'].map((a,j)=>btn('rig:'+j,a,rig===j?'primary':'outline')).join(' ')}
 <div class="moves">${moves.map(([t],j)=>btn('move:'+j,ic('play',18)+t,move===j?'on':'')).join('')}</div></section>
 <section class="card"><div class="spread"><h2>${moves[move][0]}</h2>${btn('addmove',ic('plus',17)+'Listeme ekle','outline')}</div>${animation()}<small>${move===4?'Yandan':'Üstten'} görünüm · Sarı kamera, mavi konu</small><p>${moves[move][rig+1]}</p><div class="tip">${ic('bulb')}Hareketten önce ve sonra 3 saniye sabit kal. İkinci tekrarı daha yavaş çek.</div>${!rig?btn('flight','Kalkış kontrolü','outline'):''}</section></div>`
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

