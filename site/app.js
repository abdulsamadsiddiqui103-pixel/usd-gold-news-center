const PKT = 'Asia/Karachi';
let calendar = { events: [], fetched_at: null, source: 'Forex Factory weekly JSON via FairEconomy' };
let range = 'today';
const $ = (id) => document.getElementById(id);
const fmtDate = (date, opts={}) => new Intl.DateTimeFormat('en-GB', { timeZone: PKT, ...opts }).format(date);
const dayKey = (date) => new Intl.DateTimeFormat('en-CA', { timeZone: PKT, year:'numeric', month:'2-digit', day:'2-digit' }).format(date);
const now = () => new Date();
function pairImpact(ccy, title='') {
  const t = title.toLowerCase();
  const map = {
    USD:'DXY · EUR/USD · GBP/USD · USD/JPY · XAU/USD',
    EUR:'EUR/USD · EUR/JPY · DXY · XAU/USD',
    GBP:'GBP/USD · EUR/GBP · DXY',
    JPY:'USD/JPY · EUR/JPY · XAU/USD',
    CNY:'AUD/USD · USD/CNH · XAU/USD · DXY',
    CAD:'USD/CAD · WTI crude',
    CHF:'USD/CHF · EUR/CHF · XAU/USD',
    AUD:'AUD/USD · AUD/JPY · XAU/USD',
    NZD:'NZD/USD · AUD/NZD · XAU/USD'
  };
  if (t.includes('crude') || t.includes('oil') || t.includes('opec')) return 'WTI crude · CAD pairs · DXY · XAU/USD';
  return map[ccy] || 'DXY · XAU/USD · major FX pairs';
}
function updateClock() {
  $('clock').textContent = `${fmtDate(now(),{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})} PKT`;
  $('today-date').textContent = fmtDate(now(),{weekday:'long',day:'2-digit',month:'long',year:'numeric'});
  const next = calendar.events.map(e=>({...e,dt:eventDate(e)})).filter(e=>e.dt && e.dt>now()).sort((a,b)=>a.dt-b.dt)[0];
  if (!next) { $('next-event').textContent = 'No upcoming event in the loaded feed'; $('next-countdown').textContent='—'; return; }
  $('next-event').textContent = `${next.country} · ${next.title}`;
  let ms = next.dt-now(); if(ms<0)ms=0;
  const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000);
  $('next-countdown').textContent = [h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
}
const eventDate = (e) => { const d = new Date(e.date); return Number.isNaN(d.getTime()) ? null : d; };
function render() {
  const current=now(), today=dayKey(current);
  const tomorrowDate=new Date(current.getTime()+86400000), tomorrow=dayKey(tomorrowDate);
  const impact=$('impact-filter').value, currency=$('currency-filter').value, q=$('search-filter').value.trim().toLowerCase();
  let events=calendar.events.map(e=>({...e,dt:eventDate(e)})).filter(e=>e.dt).sort((a,b)=>a.dt-b.dt);
  $('stat-today').textContent=events.filter(e=>dayKey(e.dt)===today).length;
  $('stat-high').textContent=events.filter(e=>e.impact==='High').length;
  $('stat-medium').textContent=events.filter(e=>e.impact==='Medium').length;
  $('stat-updated').textContent=calendar.fetched_at?fmtDate(new Date(calendar.fetched_at),{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'short'}):'Not yet';
  if(range==='today') events=events.filter(e=>dayKey(e.dt)===today);
  else if(range==='tomorrow') events=events.filter(e=>dayKey(e.dt)===tomorrow);
  else if(range==='week') {
    const start = new Date(`${today}T00:00:00+05:00`);
    const end = new Date(start.getTime()+7*86400000);
    events=events.filter(e=>e.dt>=start&&e.dt<end);
  }
  if(impact!=='all') events=events.filter(e=>e.impact===impact);
  if(currency!=='all') events=events.filter(e=>e.country===currency);
  if(q) events=events.filter(e=>`${e.title} ${e.country}`.toLowerCase().includes(q));
  const headings={today:"Today's events",tomorrow:"Tomorrow's events",week:'Next 7 days',all:'All loaded events'};
  $('list-heading').textContent=headings[range]; $('event-count').textContent=`${events.length} EVENTS`;
  $('events-body').innerHTML=''; $('empty-state').hidden=events.length!==0;
  if(!events.length){$('events-body').innerHTML='<tr><td colspan="8" class="empty">No scheduled events found for this view.</td></tr>';return;}
  for(const e of events){
    const tr=document.createElement('tr');
    const time=fmtDate(e.dt,{hour:'2-digit',minute:'2-digit',hour12:false});
    const date=fmtDate(e.dt,{weekday:'short',day:'2-digit',month:'short'});
    const impactClass=['High','Medium','Low'].includes(e.impact)?e.impact:'Low';
    const watch=pairImpact(e.country,e.title);
    tr.innerHTML=`<td class="time-cell">${time}<span class="subtext">${date}</span></td><td><div class="event-title"></div><span class="subtext">${e.url?`<a href="${safeUrl(e.url)}" target="_blank" rel="noopener">Source details ↗</a>`:'Scheduled release'}</span></td><td><span class="currency">${esc(e.country||'—')}</span></td><td><span class="impact ${impactClass}">${esc(e.impact||'Unknown')}</span></td><td>${esc(e.forecast||'—')}</td><td>${esc(e.previous||'—')}</td><td>${esc(e.actual||'—')}</td><td class="watch">${esc(watch)}</td>`;
    tr.querySelector('.event-title').textContent=e.title||'Untitled event';
    $('events-body').appendChild(tr);
  }
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function safeUrl(s){try{const u=new URL(s);return ['https:'].includes(u.protocol)?u.href:'#';}catch{return '#';}}
async function loadCalendar(){
  try{
    const r=await fetch(`data/calendar.json?ts=${Date.now()}`,{cache:'no-store'});
    if(!r.ok) throw new Error(`HTTP ${r.status}`);
    const payload=await r.json();
    calendar={...calendar,...payload,events:Array.isArray(payload.events)?payload.events:[]};
    $('feed-status').textContent=payload.error?'CACHED DATA · FEED UPDATE FAILED':'CALENDAR FEED LOADED';
    $('feed-status').style.color=payload.error?'#f3ad54':'#59d3a0';
    $('source-note').textContent=`Source: ${payload.source||'Economic calendar feed'}. Unofficial feed; verify important releases with the original publisher. This first version does not comprehensively cover unscheduled geopolitical headlines.`;
  }catch(err){
    $('feed-status').textContent='CALENDAR UNAVAILABLE'; $('feed-status').style.color='#ff6574';
    $('source-note').textContent='Calendar data could not be loaded. Check the GitHub Actions workflow and data/calendar.json.';
  }
  render(); updateClock();
}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); range=b.dataset.range; render();
}));
['impact-filter','currency-filter','search-filter'].forEach(id=>$(id).addEventListener('input',render));
loadCalendar(); setInterval(updateClock,1000); setInterval(loadCalendar,300000);
