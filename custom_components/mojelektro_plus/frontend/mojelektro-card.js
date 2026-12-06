/* Moj Elektro Plus dashboard card. Source: frontend/src (MIT). Built with esbuild. */
var O=n=>String(n).padStart(2,"0");function W(n){return`${n.getUTCFullYear()}-${O(n.getUTCMonth()+1)}-${O(n.getUTCDate())}`}function U(n){let[t,e,o]=n.split("-").map(Number);return new Date(Date.UTC(t,e-1,o))}function E(n,t){let e=U(n);return e.setUTCDate(e.getUTCDate()+t),W(e)}function w(n){return`${n.slice(0,7)}-01`}function $(n,t){let e=U(w(n));return e.setUTCMonth(e.getUTCMonth()+t),W(e)}function H(n=new Date){let t=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Ljubljana",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(n),e=o=>t.find(i=>i.type===o).value;return`${e("year")}-${e("month")}-${e("day")}`}function r(n){return String(n??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function h(n,t=2,e=0){let o=new Intl.NumberFormat(n==="sl"?"sl-SI":"en-GB",{minimumFractionDigits:e,maximumFractionDigits:t});return i=>i==null||Number.isNaN(i)?"\u2014":o.format(i)}function K(n){return n==="sl"?"sl-SI":"en-GB"}function x(n,t,e={day:"numeric",month:"short"}){let[o,i,a]=t.split("-").map(Number);return new Intl.DateTimeFormat(K(n),{timeZone:"UTC",...e}).format(new Date(Date.UTC(o,i-1,a)))}var k="mojelektro_plus",D="mojelektro-plus-card",I="/moj-elektro",X=900*1e3,B={en:{name:"Moj Elektro: this month",description:"This month's electricity cost so far, the projected bill, daily costs and the current price.",title:"Electricity",soFar:"So far",projected:"Projected bill",through:"data through {date}",vsPrevious:"{pct} vs last month",estimate:"Estimate",ofProjected:"{pct} of the projected bill",dailyCost:"Daily cost incl. VAT, energy-dependent charges",notPriced:"not priced",consumption:"Consumption",priceNow:"Price now",block:"block {n}",effective:"Effective price",allCharges:"all charges",missing:"Some prices are missing, so totals are not shown.",stale:"Prices could not be refreshed for over a week.",error:"Costs could not be calculated.",noData:"No readings this month yet. Moj Elektro publishes them with a delay.",billingOff:"Electricity costs are off. Turn on Electricity billing in the integration's options.",noMeter:"No Moj Elektro Plus meter found.",loading:"Loading\u2026",details:"Details",delayed:"Delayed data, not live",entry:"Meter",titleLabel:"Title",bill:"Bill",costSoFar:"Cost so far",averageDaily:"Average per day",energyOnly:"energy-dependent",coverage:"Readings",daysComplete:"{n} of {total} days",previousMonth:"Previous month",actual:"Your bill {amount}",actualDiff:"{diff} vs calculated",actualMatches:"matches",nextMonth:"Next month",noMonthData:"No readings for this month."},sl:{name:"Moj Elektro: ta mesec",description:"Stro\u0161ek elektrike ta mesec do zdaj, napoved ra\u010Duna, dnevni stro\u0161ki in trenutna cena.",title:"Elektrika",soFar:"Do zdaj",projected:"Napoved ra\u010Duna",through:"podatki do {date}",vsPrevious:"{pct} glede na prej\u0161nji mesec",estimate:"Ocena",ofProjected:"{pct} napovedanega ra\u010Duna",dailyCost:"Dnevni stro\u0161ek z DDV, postavke odvisne od porabe",notPriced:"brez cene",consumption:"Poraba",priceNow:"Cena zdaj",block:"blok {n}",effective:"Povpre\u010Dna cena",allCharges:"vse postavke",missing:"Nekatere cene manjkajo, zato zneski niso prikazani.",stale:"Cen ve\u010D kot teden dni ni bilo mogo\u010De osve\u017Eiti.",error:"Stro\u0161kov ni bilo mogo\u010De izra\u010Dunati.",noData:"Ta mesec \u0161e ni meritev. Moj Elektro jih objavi z zamikom.",billingOff:"Stro\u0161ki elektrike so izklopljeni. Vklopite obra\u010Dun elektrike v mo\u017Enostih integracije.",noMeter:"Ni najdenega \u0161tevca Moj Elektro Plus.",loading:"Nalaganje \u2026",details:"Podrobnosti",delayed:"Podatki z zamikom, ne v \u017Eivo",entry:"\u0160tevec",titleLabel:"Naslov",bill:"Ra\u010Dun",costSoFar:"Stro\u0161ek do zdaj",averageDaily:"Povpre\u010Dno na dan",energyOnly:"odvisno od porabe",coverage:"Meritve",daysComplete:"{n} od {total} dni",previousMonth:"Prej\u0161nji mesec",actual:"Va\u0161 ra\u010Dun {amount}",actualDiff:"{diff} glede na izra\u010Dun",actualMatches:"se ujema",nextMonth:"Naslednji mesec",noMonthData:"Za ta mesec ni meritev."}};function M(n){let t=B[String(n||"").toLowerCase().startsWith("sl")?"sl":"en"];return(e,o={})=>String(t[e]??B.en[e]??e).replace(/\{(\w+)\}/g,(i,a)=>o[a]??`{${a}}`)}var J=`
:host { display: block; container-type: inline-size; }
ha-card, .card { display: block; height: 100%; padding: 16px; box-sizing: border-box; }
.head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: -4px -4px 12px 0; }
.nav { display: flex; align-items: center; gap: 2px; min-width: 0; }
.nav .month {
  font-size: 14px; color: var(--primary-text-color); min-width: 7.5em; text-align: center;
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
.nav button {
  display: inline-grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%;
  background: none; color: var(--primary-text-color); cursor: pointer; font: inherit;
}
.nav button:hover:not(:disabled) { background: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06); }
.nav button:disabled { color: var(--disabled-text-color, #bdbdbd); cursor: default; }
.nav button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 0; }
.nav svg { width: 22px; height: 22px; fill: currentColor; }
.foot { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.title { margin: 0; font-size: 16px; font-weight: 500; color: var(--primary-text-color); }
.title span { color: var(--secondary-text-color); font-weight: 400; }
.link {
  font: inherit; font-size: 13px; color: var(--primary-color); text-decoration: none;
  border-radius: 4px; padding: 2px 4px; margin: -2px -4px;
}
.link:hover { text-decoration: underline; text-underline-offset: 3px; }
.link:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
.figures { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 20px; }
.label { font-size: 13px; color: var(--secondary-text-color); }
.value {
  font-size: 32px; line-height: 1.15; margin-top: 2px; color: var(--primary-text-color);
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
.projected .value { color: var(--secondary-text-color); }
.value small { font-size: 0.45em; color: var(--secondary-text-color); }
.qty { font-size: 14px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
.qty.actual { --me-actual: var(--mojelektro-actual-color, #26a69a); margin-top: 2px; }
.qty.actual .mark { display: inline-block; width: 8px; height: 8px; border-radius: 2px; background: var(--me-actual); margin-right: 6px; vertical-align: 1px; }
.qty.actual .amount { color: var(--me-actual); font-weight: 500; }
.diff.more { color: var(--error-color, #db4437); }
.diff.less, .diff.match { color: var(--success-color, #43a047); }
.sub { font-size: 12px; color: var(--secondary-text-color); margin-top: 3px; }
.pill {
  display: inline-block; padding: 1px 8px; border-radius: 9px; font-size: 11px; font-weight: 500;
  color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.22);
  margin-right: 4px; vertical-align: 1px;
}
.meter { margin: 14px 0 4px; height: 6px; border-radius: 3px; background: var(--divider-color, rgba(0,0,0,.12)); overflow: hidden; }
.meter span { display: block; height: 100%; border-radius: 3px; background: var(--energy-grid-consumption-color, #488fc2); }
.bars { margin-top: 14px; position: relative; }
.plot {
  display: flex; align-items: flex-end; gap: 2px; height: 72px; border-radius: 4px;
  outline: none; touch-action: pan-y;
}
.plot:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 4px; }
.col { flex: 1 1 0; min-width: 0; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
.col .bar { display: block; width: 100%; max-height: calc(100% - 14px); border-radius: 2px 2px 0 0; background: var(--energy-grid-consumption-color, #488fc2); }
.col .bar.gap { height: 6px; background: var(--disabled-text-color, #bdbdbd); }
.col .bar.day { height: 2px; border-radius: 1px; background: var(--disabled-text-color, #bdbdbd); opacity: 0.35; }
.col[data-i] { cursor: default; }
.col.active .bar { filter: brightness(1.25); box-shadow: 0 0 0 1px var(--primary-text-color); }
/* kWh per day above each bar: only where the bars are wide enough to read. */
.col .kwh {
  display: none; font-size: 10px; line-height: 12px; margin-bottom: 2px; white-space: nowrap;
  color: var(--secondary-text-color); font-variant-numeric: tabular-nums;
}
@container (min-width: 620px) { .col .kwh { display: block; } }
.tip {
  position: absolute; bottom: calc(100% + 4px); transform: translateX(-50%); z-index: 1;
  padding: 5px 9px; border-radius: 6px; font-size: 12px; white-space: nowrap; pointer-events: none;
  background: var(--card-background-color, #fff); color: var(--primary-text-color);
  border: 1px solid var(--divider-color, rgba(0,0,0,.12));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18); font-variant-numeric: tabular-nums;
}
.tip[hidden] { display: none; }
.axis { display: flex; justify-content: space-between; font-size: 11px; color: var(--secondary-text-color); margin-top: 4px; font-variant-numeric: tabular-nums; }
.facts {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 14px 0 0; padding-top: 12px;
  border-top: 1px solid var(--divider-color, rgba(0,0,0,.12));
}
.facts dt { font-size: 12px; color: var(--secondary-text-color); }
.facts dd { margin: 2px 0 0; font-size: 15px; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
.facts small { font-size: 12px; color: var(--secondary-text-color); }
.note { margin: 0; font-size: 13px; color: var(--secondary-text-color); }
.warn { margin: 0 0 12px; font-size: 13px; color: var(--error-color, #db4437); }
.foot { margin: 10px 0 0; font-size: 11px; color: var(--secondary-text-color); }
.loading { opacity: 0.55; transition: opacity 0.2s ease-out; }
@media (prefers-reduced-motion: reduce) { .loading { transition: none; } }
@container (max-width: 300px) { .value { font-size: 26px; } .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`;function b(n,t){return t==null?"\u2014":`${h(n,2,2)(t)} \u20AC`}function Q(n,t){return`${t>0?"+":""}${h(n,1)(t)} %`}function Z(n,t,e){let o=new Map((n||[]).map(a=>[a.date,a])),i=[];for(let a=t;a<=e;a=E(a,1)){let s=o.get(a);i.push({date:a,value:s?s.variable_incl_vat:void 0,kwh:s?s.kwh:void 0})}return i}function tt(n,t,e){if(!e||e.value===void 0)return"";let o=x(n,e.date,{weekday:"short",day:"numeric",month:"short"}),i=e.value===null?t("notPriced"):b(n,e.value),a=e.kwh==null?"":` \xB7 ${h(n,1,1)(e.kwh)} kWh`;return`${o}: ${i}${a}`}function et(n,t){if(!t.length)return"";let e=Math.max(...t.map(i=>i.value||0),.01),o=h(n,0);return t.map((i,a)=>{if(i.value===void 0)return'<div class="col"><span class="bar day"></span></div>';let s=i.kwh==null?"":`<span class="kwh">${r(o(i.kwh))}</span>`;if(i.value===null)return`<div class="col" data-i="${a}">${s}<span class="bar gap"></span></div>`;let l=Math.max(3,i.value/e*100);return`<div class="col" data-i="${a}">${s}<span class="bar" style="height:${l.toFixed(1)}%"></span></div>`}).join("")}function y(n){return E($(n,1),-1)}function at(n,t){let e=$(t,-1).slice(0,7);return(n.months||[]).find(o=>o.month===e)?.total??null}function nt({lang:n,t,meter:e,billing:o,error:i}){if(i)return`<p class="warn" role="alert">${r(i)}</p>`;if(e===null)return`<p class="note">${r(t("noMeter"))}</p>`;if(!e)return`<p class="note" role="status">${r(t("loading"))}</p>`;if(!e.billing_enabled)return`<p class="note">${r(t("billingOff"))}</p>`;if(!o)return`<p class="note" role="status">${r(t("loading"))}</p>`;let a=o.period,s=o.snapshot||{};if(!a)return`<p class="note">${r(t(o.current?"noData":"noMonthData"))}</p>`;let l=a.kind==="month_to_date",d=l?s.forecast?.bill:null,m=h(n,1,1),u=h(n,4,4),f=c=>c!=null?`<div class="qty">${m(c)} kWh</div>`:"",j=a.missing?.length?t("missing"):s.status==="stale_prices"&&l?t("stale"):s.status==="error"?t("error"):"",v=a.data_last&&a.data_last<y(a.first)?t("through",{date:x(n,a.data_last,{day:"numeric",month:"long"})}):"",C=l?s.change_vs_previous:null;if(!l){let c=at(o,a.first);c&&a.total!=null&&(C=(a.total/c-1)*100)}let N=C!=null?t("vsPrevious",{pct:Q(n,C)}):"",_=a.first,L=y(_),G=Z(o.days,_,L),z=(o.days||[]).filter(c=>c.complete&&c.variable_incl_vat!=null),F=z.length&&!(o.days||[]).some(c=>c.complete&&c.variable_incl_vat==null)?z.reduce((c,p)=>c+p.variable_incl_vat,0)/z.length:null,S,R="",T;if(l){let c=a.total!=null&&d?.total?Math.min(100,Math.max(0,a.total/d.total*100)):null,p=o.current_prices||{};S=`
      <div class="sofar">
        <div class="label">${r(t("soFar"))}</div>
        <div class="value">${r(b(n,a.total))}</div>
        ${f(a.kwh)}
        <div class="sub">${r(v)}</div>
      </div>
      <div class="projected">
        <div class="label">${r(t("projected"))}</div>
        <div class="value">${r(b(n,d?.total))}</div>
        ${f(s.forecast?.projected_kwh)}
        <div class="sub"><span class="pill">${r(t("estimate"))}</span>${r(N)}</div>
      </div>`,c!=null&&(R=`<div class="meter" role="img" aria-label="${r(t("ofProjected",{pct:`${h(n,0)(c)} %`}))}"><span style="width:${c.toFixed(1)}%"></span></div>`),T=`
      <div><dt>${r(t("averageDaily"))}</dt><dd>${r(b(n,F))}<div class="sub">${r(t("energyOnly"))}</div></dd></div>
      <div><dt>${r(t("priceNow"))}</dt><dd>${p.total_variable_incl_vat!=null?`${u(p.total_variable_incl_vat)} <small>\u20AC/kWh</small>`:"\u2014"}${p.block?`<div class="sub">${r(t("block",{n:p.block}))}</div>`:""}</dd></div>
      <div><dt>${r(t("effective"))}</dt><dd>${a.effective_price!=null?`${u(a.effective_price)} <small>\u20AC/kWh</small>`:"\u2014"}<div class="sub">${r(t("allCharges"))}</div></dd></div>`}else{let c=a.kind==="month",p=c?o.actual_bills?.[_.slice(0,7)]??null:null,q="";if(p!=null){let g=a.total!=null?Math.round((p-a.total)*100)/100:null,A=g==null?"":g===0?t("actualMatches"):t("actualDiff",{diff:`${g>0?"+":"\u2212"}${h(n,2,2)(Math.abs(g))} \u20AC`}),Y=g==null?"":g>0?"more":g<0?"less":"match";q=`<div class="qty actual"><span class="mark" aria-hidden="true"></span><span class="amount">${r(t("actual",{amount:b(n,p)}))}</span>${A?` \xB7 <span class="diff ${Y}">${r(A)}</span>`:""}</div>`}S=`
      <div class="sofar">
        <div class="label">${r(t(c?"bill":"costSoFar"))}</div>
        <div class="value">${r(b(n,a.total))}</div>
        ${q}
        <div class="sub">${r([v,N].filter(Boolean).join(" \xB7 "))}</div>
      </div>
      <div class="projected">
        <div class="label">${r(t("consumption"))}</div>
        <div class="value">${m(a.kwh)} <small>kWh</small></div>
        <div class="sub">${r(t("daysComplete",{n:a.complete_days??0,total:a.days??0}))}</div>
      </div>`,T=`
      <div><dt>${r(t("averageDaily"))}</dt><dd>${r(b(n,F))}<div class="sub">${r(t("energyOnly"))}</div></dd></div>
      <div><dt>${r(t("effective"))}</dt><dd>${a.effective_price!=null?`${u(a.effective_price)} <small>\u20AC/kWh</small>`:"\u2014"}<div class="sub">${r(t("allCharges"))}</div></dd></div>
      <div><dt>${r(t("coverage"))}</dt><dd>${h(n,1)(a.coverage)} <small>%</small></dd></div>`}return`
    ${j?`<p class="warn" role="status">${r(j)}</p>`:""}
    <div class="figures">${S}</div>
    ${R}
    <div class="bars">
      <div class="plot" tabindex="0" role="group" aria-label="${r(t("dailyCost"))}" aria-describedby="tip">${et(n,G)}</div>
      <div class="tip" id="tip" role="status" hidden></div>
      <div class="axis"><span>${r(x(n,_))}</span><span>${r(x(n,L))}</span></div>
    </div>
    <dl class="facts">${T}</dl>`}var ot='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 16.58 10.83 12l4.58-4.59L14 6l-6 6 6 6z"/></svg>',rt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.59 16.58 13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>',P=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._meter=void 0,this._billing=null,this._error=null,this._loadedAt=0,this._month=null,this._seq=0,this._busy=!1,this.shadowRoot.addEventListener("click",t=>this._onClick(t))}static getConfigForm(){return{schema:[{name:"entry_id",selector:{config_entry:{integration:k}}},{name:"title",selector:{text:{}}}],computeLabel:(t,e,o)=>{let i=M(o?.locale?.language||o?.language);return t.name==="entry_id"?i("entry"):i("titleLabel")}}}static getStubConfig(){return{}}setConfig(t){this._config={...t||{}},this._meter=void 0,this._billing=null,this._loadedAt=0,this._month=null,this._render(),this._hass&&this._load()}set hass(t){let e=!this._hass;this._hass=t,(e||Date.now()-this._loadedAt>X)&&this._load()}getCardSize(){return 5}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){this._subscribe()}disconnectedCallback(){this._unsub?.(),this._unsub=null}async _subscribe(){if(!(this._unsub||!this._hass?.connection))try{this._unsub=await this._hass.connection.subscribeMessage(()=>this._load(),{type:`${k}/subscribe`})}catch{}}get _lang(){return this._hass?.locale?.language||this._hass?.language||"en"}get _currentMonth(){return w(H())}get _shownMonth(){return this._month||this._currentMonth}get _firstMonth(){let t=this._billing?.months;if(t?.length)return`${t[0].month}-01`;let e=this._meter?.earliest_allowed;return e?w(e):this._currentMonth}get _bars(){let t=this._billing?.period;return t?Z(this._billing.days,t.first,y(t.first)):[]}_bindPlot(){let t=this.shadowRoot.querySelector(".plot");t&&(this._active=null,t.addEventListener("pointermove",e=>{let o=e.target.closest?.(".col[data-i]");o&&this._showDay(Number(o.dataset.i))}),t.addEventListener("pointerleave",()=>this._showDay(null)),t.addEventListener("blur",()=>this._showDay(null)),t.addEventListener("focus",()=>{this._active==null&&this._showDay(this._lastWithData())}),t.addEventListener("keydown",e=>this._onPlotKey(e)))}_lastWithData(){let t=this._bars;for(let e=t.length-1;e>=0;e--)if(t[e].value!==void 0)return e;return null}_onPlotKey(t){let o=this._bars.map((s,l)=>s.value===void 0?-1:l).filter(s=>s>=0);if(!o.length)return;let i=o.indexOf(this._active),a;if(t.key==="ArrowRight")a=o[Math.min(o.length-1,i+1)];else if(t.key==="ArrowLeft")a=o[i<0?o.length-1:Math.max(0,i-1)];else if(t.key==="Home")a=o[0];else if(t.key==="End")a=o.at(-1);else if(t.key==="Escape")a=null;else return;t.preventDefault(),this._showDay(a)}_showDay(t){let e=this.shadowRoot,o=e.querySelector(".tip"),i=e.querySelector(".plot");if(!o||!i)return;e.querySelector(".col.active")?.classList.remove("active");let a=t==null?null:this._bars[t],s=tt(this._lang,M(this._lang),a);if(this._active=s?t:null,!s){o.hidden=!0;return}let l=i.querySelector(`.col[data-i="${t}"]`);l?.classList.add("active"),o.textContent=s,o.hidden=!1;let d=i.clientWidth||1,m=l?l.offsetLeft+l.offsetWidth/2:d/2,u=o.offsetWidth/2;o.style.left=`${Math.min(Math.max(m,u),Math.max(u,d-u))}px`}_onClick(t){let e=t.target.closest?.("button[data-step]");if(e&&!e.disabled){let i=$(this._shownMonth,Number(e.dataset.step));this._month=i>=this._currentMonth?null:i,this._restoreFocus=e.dataset.step,this._load();return}t.target.closest?.("a.link")&&(t.preventDefault(),history.pushState(null,"",I),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}async _load(){if(!this._hass)return;let t=++this._seq;this._busy=!0,this._loadedAt=Date.now(),this._billing&&this._render();let e=this._meter,o=null,i=null;try{let{meters:a}=await this._hass.callWS({type:`${k}/meters`});if(e=a.find(s=>s.entry_id===this._config.entry_id)||a.find(s=>s.billing_enabled)||a[0]||null,e?.billing_enabled){let s=this._shownMonth,l=s===this._currentMonth,d=e.latest_day,m=d&&d<y(s)?d:y(s),u=d&&d>=s,f=await this._hass.callWS({type:`${k}/billing`,entry_id:e.entry_id,start:s,end:u?m:s});o=f.enabled?{...f,current:l}:null,o&&!u&&(o.period=null)}}catch(a){i=a?.message||String(a)}t===this._seq&&(this._meter=e,this._billing=o,this._error=i,this._busy=!1,this._render(),this._subscribe())}_render(){let t=M(this._lang),e=this._lang,o=this._shownMonth,i=this._config.title||t("title"),a=nt({lang:e,t,meter:this._meter,billing:this._billing,error:this._error}),s=!!this._hass?.panels?.["moj-elektro"],l=!!this._meter?.billing_enabled,d=!l||o<=this._firstMonth,m=!l||o>=this._currentMonth,u=x(e,o,{month:"long",year:"numeric"});if(this.shadowRoot.innerHTML=`<style>${J}</style>
      <ha-card>
        <div class="head">
          <h2 class="title">${r(i)}</h2>
          ${l?`<div class="nav">
            <button type="button" data-step="-1" aria-label="${r(t("previousMonth"))}" title="${r(t("previousMonth"))}"${d?" disabled":""}>${ot}</button>
            <span class="month" aria-live="polite">${r(u)}</span>
            <button type="button" data-step="1" aria-label="${r(t("nextMonth"))}" title="${r(t("nextMonth"))}"${m?" disabled":""}>${rt}</button>
          </div>`:""}
        </div>
        <div class="${this._busy&&this._billing?"loading":""}">${a}</div>
        ${l?`<p class="foot"><span>${r(t("delayed"))}</span>${s?`<a class="link" href="${I}">${r(t("details"))}</a>`:""}</p>`:""}
      </ha-card>`,this._bindPlot(),this._restoreFocus){let f=[...this.shadowRoot.querySelectorAll("button[data-step]")];(f.find(v=>v.dataset.step===this._restoreFocus&&!v.disabled)||f.find(v=>!v.disabled))?.focus(),this._busy||(this._restoreFocus=null)}}};customElements.get(D)||customElements.define(D,P);var V=M(typeof navigator<"u"?navigator.language:"en");window.customCards=window.customCards||[];window.customCards.some(n=>n.type===D)||window.customCards.push({type:D,name:V("name"),description:V("description"),preview:!0,documentationURL:"https://github.com/astritzeqiri/moj-elektro-plus-ha/blob/main/docs/dashboard.md"});export{M as cardStrings,Z as dailyBars,tt as dayText,nt as renderCardBody};
