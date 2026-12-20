'use strict';
const $=x=>document.querySelector(x),$all=x=>Array.from(document.querySelectorAll(x)),main=$('main'),dialog=$('dialog');
const paths={
 camera:'M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 calendar:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M7 14H9M14 14H16M7 17H9',
 play:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M10 8L16 12L10 16Z',
 list:'M3 5L5 7L8 3M3 12L5 14L8 10M3 19L5 21L8 17M11 5H21M11 12H21M11 19H21',
 gear:'M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5Z M15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12',
 pin:'M20 10C20 15 12 22 12 22S4 15 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 moon:'M20.5 14A9 9 0 0 1 10 3A9.5 9.5 0 1 0 20.5 14ZM17 3V8M14.5 5.5H19.5M21 9V11M20 10H22',
 down:'M6 9L12 15L18 9',sun:'M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.5 6.5M17.5 17.5L19 19M5 19L6.5 17.5M17.5 6.5L19 5',
 cloud:'M6 19H18A4.5 4.5 0 1 0 17 10A7 7 0 0 0 3.5 12A4 4 0 0 0 6 19Z',
 wind:'M2 8H11A3 3 0 1 0 8 5M2 12H19A3 3 0 1 0 16 9M4 16H13A3 3 0 1 1 10 19',
 compass:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16.5 7.5L14 14L7.5 16.5L10 10Z',
 tune:'M3 6H7M11 6H21M3 12H13M17 12H21M3 18H6M10 18H21M7 4V8H11V4ZM13 10V14H17V10ZM6 16V20H10V16Z',
 drone:'M5 5L10 10M14 14L19 19M19 5L14 10M10 14L5 19M9 9H15V15H9ZM8 4A3.5 3.5 0 1 0 4 8M16 4A3.5 3.5 0 1 1 20 8M8 20A3.5 3.5 0 1 1 4 16M16 20A3.5 3.5 0 1 0 20 16',
 phone:'M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2M10 18.5H14',
 video:'M4 5H14Q16 5 16 7V17Q16 19 14 19H4Q2 19 2 17V7Q2 5 4 5M16 10L22 6V18L16 14',
 check:'M4 12L10 18L20 6',save:'M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z',
 target:'M3 9V5Q3 3 5 3H9M15 3H19Q21 3 21 5V9M21 15V19Q21 21 19 21H15M9 21H5Q3 21 3 19V15M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 bulb:'M9 18V16C1 9 7 3 12 3S23 9 15 16V18ZM10 21H14',close:'M5 5L19 19M19 5L5 19',
 plus:'M12 4V20M4 12H20',rise:'M2 17H22M5 21H19M6 17A6 6 0 0 1 18 17M12 8V2M9 5L12 2L15 5M3 9L5 11M21 9L19 11',
 set:'M2 17H22M5 21H19M6 17A6 6 0 0 1 18 17M12 8V2M9 5L12 8L15 5M3 9L5 11M21 9L19 11',
 info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 11V17M12 7V7.2'
};
const ic=(n,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.75"><path d="${paths[n]}"/></svg>`;
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,cl='',label='')=>`<button type="button" class="${cl}" data-do="${a}" ${label?'aria-label="'+esc(label)+'"':''}>${t}</button>`;
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('kadraj.'+key))??def}catch{return def}};
function write(k,x){try{localStorage.setItem('kadraj.'+k,JSON.stringify(x))}catch{note('Kalıcı kayıt yapılamadı.')}}
let timer;function note(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
const defaults=[['Bodrum, Muğla',37.034,27.43],['İstanbul',41.008,28.978],['İzmir',38.424,27.143],['Ankara',39.933,32.86],['Antalya',36.897,30.713],['Göreme, Nevşehir',38.643,34.829]].map(([name,lat,lon])=>({name,lat,lon}));
let places=read('spots',defaults),place=read('place',places[0]),s=read('prefs',{cam:0,scene:0,video:0,light:-1,rate:0,tripod:0,app:0,profile:0});
let saved=read('saved',[]),lists=read('lists',{}),view=0,d,m,live=true,wx=null,loading=false,weatherRequest=0;
function now(){let t=localNow();d=t.slice(0,10);m=minute(t.slice(11));live=true}
now();
function openCanon(){
 if(location.hash!=='#g7x2')return;
 s={...s,cam:3,zoom:0,video:0,scene:0,rate:0,light:-1,tripod:0};
 write('prefs',s);history.replaceState(null,'','#cekim')
}
openCanon();
window.addEventListener('hashchange',openCanon);
const nav=['cekim','plan','hareket','liste'],names=['Çekim','Planlayıcı','Hareketler','Listem'];
$('#gear').innerHTML=ic('gear',21);
function weather(day=d,mins=m){
 const h=wx?.hourly,k=h?.time.indexOf(day+'T'+pad(Math.floor(mins/60))+':00');
 return k>=0&&h.temperature_2m[k]!=null?{temp:round(h.temperature_2m[k]),wind:round(h.wind_speed_10m[k]),gust:round(h.wind_gusts_10m[k]),cloud:h.cloud_cover[k],low:h.cloud_cover_low[k],mid:h.cloud_cover_mid[k],high:h.cloud_cover_high[k],rain:h.precipitation_probability[k]}:null
}
async function forecast(force=false){
 const id=++weatherRequest,key='weather'+place.lat+','+place.lon;
 wx=read(key,null);loading=true;render();
 if(!force&&wx&&Date.now()-wx.stamp<1800000){loading=false;render();return}
 try{
 const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+place.lat+'&longitude='+place.lon+'&hourly=temperature_2m,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,wind_speed_10m,wind_gusts_10m,precipitation_probability&timezone=Europe%2FIstanbul&forecast_days=7',{signal:AbortSignal.timeout(8500)});
 const x=await res.json();if(x.hourly&&id===weatherRequest){wx={hourly:x.hourly,stamp:Date.now()};write(key,wx)}
 }catch{}finally{if(id===weatherRequest){loading=false;render()}}
}
function suggested(){const p=phase(d,m,place);return p==='Gündüz'?(weather()?.cloud>=55?1:0):lights.indexOf(p)}
function light(){return s.light<0?suggested():s.light}
function hero(){
 const ph=phase(d,m,place),v=sunlight(d,place),w=weather(),tom=addDay(d,1);
 const next=[[v[0],'Mavi saat'],[v[1],'Altın saat'],[v[2],'Gün doğumu'],[v[3],'Altın saat sonu'],[v[4],'Altın saat'],[v[5],'Gün batımı'],[v[6],'Mavi saat'],[v[7],'Gece']].find(x=>x[0]>m)||[sunlight(tom,place)[0],'Yarın mavi saat'];
 const x=12+m*456/1440,rx=12+v[2]*456/1440,sx=12+v[5]*456/1440;
 function y(i){let n=(i-v[2])/(v[5]-v[2]);return n<0?78+18*Math.sin(Math.PI/2*(1-i/v[2])):n>1?78+18*Math.sin(Math.PI/2*(i-v[5])/(1440-v[5])):78-60*Math.sin(Math.PI*n)}
 let curve='',above='';
 for(let i=0;i<=1440;i+=6){let pt=(12+i*456/1440)+' '+y(i);curve+=(i?'L':'M')+pt;if(i>=v[2]&&i<=v[5])above+=(above?'L':'M')+pt}
 return `<section class="hero"><div class="place">
 ${btn('place',ic('pin',18)+esc(place.name)+ic('down',16),'location')}
 <h1>${ic(ph==='Gece'?'moon':ph==='Gündüz'?'sun':'set',36)}${ph}</h1>
 <button class="next" data-do="solar">${next[1]} <b>${asTime(next[0])}</b></button>
 ${btn('weather',w?ic(w.cloud>45?'cloud':'sun',19)+w.temp+'°C <i></i>'+ic('wind',18)+w.wind+' km/sa <i></i>'+ic('cloud',18)+'%'+w.cloud+(Date.now()-wx.stamp>3600000?' · kayıt':''):ic('cloud',17)+(loading?'Hava yükleniyor…':'Hava verisi yok'),'weather')}
 </div><div class="chart">
 <div class="spread">${btn('solar',ic('sun',18)+'Güneş yolu','sunlabel')}${btn('compass',ic('compass',17)+'Pusula','glass')}</div>
 <div class="plot"><svg viewBox="0 0 480 111" width="100%" aria-hidden="true">
 <defs><linearGradient id="sunFill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffb046" stop-opacity=".38"/><stop offset="1" stop-color="#ffb046" stop-opacity="0"/></linearGradient></defs>
 <path d="M12 78H468" stroke="#fff" stroke-dasharray="3 5" opacity=".46"/>
 <path d="${curve}" stroke="#c3cfe9" stroke-dasharray="4 5" fill="none" opacity=".75" stroke-width="1.6"/>
 <path d="${above}L${sx} 78L${rx} 78Z" fill="url(#sunFill)"/>
 <path d="${above}" fill="none" stroke="#ffc165" stroke-width="2.5"/>
 ${[rx,sx].map(a=>`<circle cx="${a}" cy="78" r="4.4" fill="#ffc269"/>`).join('')}
 <path d="M${x} ${y(m)}V14" stroke="#ffffff88" stroke-dasharray="3 4"/>
 <circle cx="${x}" cy="${y(m)}" r="12" fill="#ffe1a8" opacity=".24"/><circle cx="${x}" cy="${y(m)}" r="5.5" stroke="#fff1cc" stroke-width="2" fill="#ffc167"/>
 </svg><input aria-label="Günün saati" type="range" id="scrub" min="0" max="1439" value="${m}" aria-valuetext="${asTime(m)}"></div>
 <div class="times">${btn('sun:2',ic('rise')+'Doğuş <b>'+asTime(v[2])+'</b>')}${btn('sun:4',ic('sun')+'Altın saat <b>'+asTime(v[4])+'</b>')}${btn('sun:5',ic('set')+'Batış <b>'+asTime(v[5])+'</b>')}</div>
 </div></section>`
}
function group(k,arr,cl=''){
 return `<div class="group ${cl}">${arr.map((t,j)=>`<button data-do="set:${k}:${j}" aria-pressed="${s[k]===j}" class="${s[k]===j?'on':''}">${t}</button>`).join('')}</div>`
}
const label=t=>'<h3>'+t+'</h3>';
function options(){
 const {cam,video:v,scene:i,app}=s,phone=cam===2,drone=cam===1;
 return `<section class="card options"><div class="spread"><h2>${ic('tune')}Çekim ayarları</h2>${group('video',[ic('camera',17)+'Fotoğraf',ic('video',17)+'Video'],'switch')}</div>
 ${label('Ekipman')}${group('cam',cams.map((a,j)=>ic(['camera','drone','phone','camera'][j],23)+a),'devices')}
 ${label('Sahne')}${group('scene',subjects.map((a,j)=>`<span class="thumb t${j}"></span><span>${a}</span>${i===j?ic('check',16):''}`),'scenes')}
 ${v&&phone?label('Uygulama')+group('app',['Kamera','Blackmagic']):''}
 ${v&&drone?label('Renk profili')+group('profile',['D-Cinelike','Normal']):''}
 ${cam===3?label('Zoom · 35 mm eşdeğeri')+group('zoom',['Önerilen','24 mm','35 mm','100 mm'],'zoom'):''}
 ${v?label('Kayıt hızı')+group('rate',cam===3?['Full HD 25p','Full HD 50p']:cam===0?['MR1 · 25p','MR2 · 50p','MR3 · 100p']:phone&&!app?['4K 25p','HD 120p','HD 240p']:['4K 25p','4K 50p']):''}
 <div class="dual"><div>${label('Işık koşulu')}${btn('light',ic(light()===5?'moon':light()===1?'cloud':'sun',19)+lights[light()]+(s.light<0?'<small>Oto</small>':'')+ic('down',17),'field')}</div>
 ${!v&&cam!==1&&i>=2?'<div>'+label('Destek')+group('tripod',['Elde','Tripod'])+'</div>':''}</div>
 </section>`
}
function result(){
 const r=recommendations(s,light(),weather());
 return `<section class="card result"><div class="spread"><h2>${ic('target',22)}Önerilen ayarlar</h2>${btn('save',ic('save',19)+'Kaydet','outline')}</div>
 <div class="metrics">${r.main.map(([k,v])=>`<div><span>${k}</span><strong class="${v.length>7?'long':''}">${v}</strong></div>`).join('')}</div>
 <div class="rows">${r.rows.map(([k,v])=>`<div class="spread"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
 <div class="tip">${ic('bulb',19)}<div>${r.tip}</div></div>
 <div class="tools">${btn('help',ic('info',17)+'Ayar rehberi')}${btn('sim',ic('tune',17)+'Pozlama simülatörü')}${s.cam===1?btn('flight',ic('list',18)+'Kalkış') :''}</div></section>`
}
function render(){
 s.zoom??=0;
 view=Math.max(0,nav.indexOf(location.hash.slice(1)));
 $('nav').innerHTML=names.map((n,i)=>`<a href="#${nav[i]}" ${view===i?'aria-current="page"':''}>${ic(['camera','calendar','play','list'][i],19)}${n}</a>`).join('');
 $('#clock').innerHTML=btn('date',ic('calendar',17)+dateTR(d)+' <b>'+asTime(m)+'</b>'+ic('down',15),'date')+(live?'':btn('now','Şimdi','outline'));
 main.innerHTML=(view<2?hero():'')+[()=>'<div class="columns">'+options()+result()+'</div>',planner,motionPage,listPage][view]();
 startLesson();
 if(view===0)main.innerHTML+='<footer>'+esc(cams[s.cam])+' · '+glass[s.cam]+'<span>Hava tahmini · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></span></footer>';
}


