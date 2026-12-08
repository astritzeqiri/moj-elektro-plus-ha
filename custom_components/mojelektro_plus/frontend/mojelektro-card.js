/* Moj Elektro Plus dashboard card. Source: frontend/src (MIT). Built with esbuild. */
var U=n=>String(n).padStart(2,"0");function B(n){return`${n.getUTCFullYear()}-${U(n.getUTCMonth()+1)}-${U(n.getUTCDate())}`}function O(n){let[t,e,o]=n.split("-").map(Number);return new Date(Date.UTC(t,e-1,o))}function V(n,t){let e=O(n);return e.setUTCDate(e.getUTCDate()+t),B(e)}function P(n){return`${n.slice(0,7)}-01`}function F(n,t){let e=O(P(n));return e.setUTCMonth(e.getUTCMonth()+t),B(e)}function I(n=new Date){let t=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Ljubljana",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(n),e=o=>t.find(r=>r.type===o).value;return`${e("year")}-${e("month")}-${e("day")}`}function i(n){return String(n??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function m(n,t=2,e=0){let o=new Intl.NumberFormat(n==="sl"?"sl-SI":"en-GB",{minimumFractionDigits:e,maximumFractionDigits:t});return r=>r==null||Number.isNaN(r)?"\u2014":o.format(r)}function Q(n){return n==="sl"?"sl-SI":"en-GB"}function $(n,t,e={day:"numeric",month:"short"}){let[o,r,a]=t.split("-").map(Number);return new Intl.DateTimeFormat(Q(n),{timeZone:"UTC",...e}).format(new Date(Date.UTC(o,r-1,a)))}var L="mojelektro_plus",N="mojelektro-plus-card",H="/moj-elektro",tt=900*1e3,G="mojelektro-plus-day-dialog",et="mojelektro-day.js",Y={en:{name:"Moj Elektro: this month",description:"This month's electricity cost so far, the projected bill, daily costs and the current price.",title:"Electricity",soFar:"So far",projected:"Projected bill",through:"data through {date}",vsPrevious:"{pct} vs last month",estimate:"Estimate",ofProjected:"{pct} of the projected bill",dailyCost:"Daily cost incl. VAT, energy-dependent charges",notPriced:"not priced",consumption:"Consumption",priceNow:"Price now",block:"block {n}",effective:"Effective price",allCharges:"all charges",missing:"Some prices are missing, so totals are not shown.",stale:"Prices could not be refreshed for over a week.",error:"Costs could not be calculated.",noData:"No readings this month yet. Moj Elektro publishes them with a delay.",billingOff:"Electricity costs are off. Turn on Electricity billing in the integration's options.",noMeter:"No Moj Elektro Plus meter found.",loading:"Loading\u2026",details:"Details",delayed:"Delayed data, not live",entry:"Meter",titleLabel:"Title",bill:"Bill",costSoFar:"Cost so far",averageDaily:"Average per day",energyOnly:"energy-dependent",coverage:"Readings",daysComplete:"{n} of {total} days",previousMonth:"Previous month",actual:"Your bill {amount}",actualDiff:"{diff} vs calculated",actualMatches:"matches",nextMonth:"Next month",noMonthData:"No readings for this month.",missingFor:"Totals need {list}.",missingHint:"Add them in the integration's Electricity billing options.",need_supplier_tariff:"supplier prices",need_dynamic_prices:"market prices",need_network_tariff:"the network tariff",need_network_blocks:"time blocks",need_contributions:"contributions and excise duty",need_vat:"VAT",need_contracted_power:"your contracted power",need_contribution_power:"the contribution billing power",dailyKwh:"Daily consumption",projectedUse:"Projected use",ofProjectedUse:"{pct} of the projected use",supplierEnergy:"Supplier energy",supplierPrice:"Supplier price",exclVat:"excl. VAT",inclVat:"incl. VAT",monthAverage:"month average, excl. VAT",yourBill:"Your bill",onYourBill:"{price} \u20AC/kWh on your bill",perDay:"complete days"},sl:{name:"Moj Elektro: ta mesec",description:"Stro\u0161ek elektrike ta mesec do zdaj, napoved ra\u010Duna, dnevni stro\u0161ki in trenutna cena.",title:"Elektrika",soFar:"Do zdaj",projected:"Napoved ra\u010Duna",through:"podatki do {date}",vsPrevious:"{pct} glede na prej\u0161nji mesec",estimate:"Ocena",ofProjected:"{pct} napovedanega ra\u010Duna",dailyCost:"Dnevni stro\u0161ek z DDV, postavke odvisne od porabe",notPriced:"brez cene",consumption:"Poraba",priceNow:"Cena zdaj",block:"blok {n}",effective:"Povpre\u010Dna cena",allCharges:"vse postavke",missing:"Nekatere cene manjkajo, zato zneski niso prikazani.",stale:"Cen ve\u010D kot teden dni ni bilo mogo\u010De osve\u017Eiti.",error:"Stro\u0161kov ni bilo mogo\u010De izra\u010Dunati.",noData:"Ta mesec \u0161e ni meritev. Moj Elektro jih objavi z zamikom.",billingOff:"Stro\u0161ki elektrike so izklopljeni. Vklopite obra\u010Dun elektrike v mo\u017Enostih integracije.",noMeter:"Ni najdenega \u0161tevca Moj Elektro Plus.",loading:"Nalaganje \u2026",details:"Podrobnosti",delayed:"Podatki z zamikom, ne v \u017Eivo",entry:"\u0160tevec",titleLabel:"Naslov",bill:"Ra\u010Dun",costSoFar:"Stro\u0161ek do zdaj",averageDaily:"Povpre\u010Dno na dan",energyOnly:"odvisno od porabe",coverage:"Meritve",daysComplete:"{n} od {total} dni",previousMonth:"Prej\u0161nji mesec",actual:"Va\u0161 ra\u010Dun {amount}",actualDiff:"{diff} glede na izra\u010Dun",actualMatches:"se ujema",nextMonth:"Naslednji mesec",noMonthData:"Za ta mesec ni meritev.",missingFor:"Za zneske manjka: {list}.",missingHint:"Dodajte v mo\u017Enostih obra\u010Duna elektrike v integraciji.",need_supplier_tariff:"cene dobavitelja",need_dynamic_prices:"borzne cene",need_network_tariff:"omre\u017Enina",need_network_blocks:"\u010Dasovni bloki",need_contributions:"prispevki in tro\u0161arina",need_vat:"DDV",need_contracted_power:"dogovorjena mo\u010D",need_contribution_power:"obra\u010Dunska mo\u010D za prispevek",dailyKwh:"Dnevna poraba",projectedUse:"Napoved porabe",ofProjectedUse:"{pct} napovedane porabe",supplierEnergy:"Energija dobavitelja",supplierPrice:"Cena dobavitelja",exclVat:"brez DDV",inclVat:"z DDV",monthAverage:"povpre\u010Dje meseca, brez DDV",yourBill:"Va\u0161 ra\u010Dun",onYourBill:"{price} \u20AC/kWh po va\u0161em ra\u010Dunu",perDay:"celi dnevi"}};function A(n){let t=Y[String(n||"").toLowerCase().startsWith("sl")?"sl":"en"];return(e,o={})=>String(t[e]??Y.en[e]??e).replace(/\{(\w+)\}/g,(r,a)=>o[a]??`{${a}}`)}var at=`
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
.col[data-i] { cursor: pointer; }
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
.info {
  margin: 0 0 14px; padding: 8px 10px; border-radius: 6px; font-size: 13px; line-height: 1.4;
  color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.12);
}
.info span { color: var(--secondary-text-color); }
.qty .amount { color: var(--primary-text-color); }
.value.actual { color: var(--mojelektro-actual-color, #26a69a); }
.warn { margin: 0 0 12px; font-size: 13px; color: var(--error-color, #db4437); }
.foot { margin: 10px 0 0; font-size: 11px; color: var(--secondary-text-color); }
.loading { opacity: 0.55; transition: opacity 0.2s ease-out; }
@media (prefers-reduced-motion: reduce) { .loading { transition: none; } }
@container (max-width: 300px) { .value { font-size: 26px; } .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`;function y(n,t){return t==null?"\u2014":`${m(n,2,2)(t)} \u20AC`}function nt(n){try{return n.matches(":focus-visible")}catch{return!0}}function ot(n,t){try{return new Intl.ListFormat(n,{type:"conjunction"}).format(t)}catch{return t.join(", ")}}function it(n,t){return`${t>0?"+":""}${m(n,1)(t)} %`}function q(n,t,e){let o=new Map((n||[]).map(a=>[a.date,a])),r=[];for(let a=t;a<=e;a=V(a,1)){let s=o.get(a);r.push({date:a,value:s?s.variable_incl_vat:void 0,kwh:s?s.kwh:void 0})}return r}function rt(n,t,e,o=!1){if(!e||e.value===void 0)return"";let r=$(n,e.date,{weekday:"short",day:"numeric",month:"short"}),a=e.kwh==null?"":`${m(n,1,1)(e.kwh)} kWh`;if(o&&e.value===null)return`${r}: ${a||t("notPriced")}`;let s=e.value===null?t("notPriced"):y(n,e.value);return`${r}: ${s}${a?` \xB7 ${a}`:""}`}function K(n){return n?.period?.total==null}function st(n,t,e=!1){if(!t.length)return"";e&&(t=t.map(a=>a.value===void 0?a:{...a,value:a.kwh??null}));let o=Math.max(...t.map(a=>a.value||0),.01),r=m(n,0);return t.map((a,s)=>{if(a.value===void 0)return'<div class="col"><span class="bar day"></span></div>';let c=a.kwh==null||e?"":`<span class="kwh">${i(r(a.kwh))}</span>`;if(a.value===null)return`<div class="col" data-i="${s}">${c}<span class="bar gap"></span></div>`;let u=Math.max(3,a.value/o*100);return`<div class="col" data-i="${s}">${c}<span class="bar" style="height:${u.toFixed(1)}%"></span></div>`}).join("")}function E(n){return V(F(n,1),-1)}function lt(n,t){let e=F(t,-1).slice(0,7);return(n.months||[]).find(o=>o.month===e)?.total??null}function ct({lang:n,t,meter:e,billing:o,error:r}){if(r)return`<p class="warn" role="alert">${i(r)}</p>`;if(e===null)return`<p class="note">${i(t("noMeter"))}</p>`;if(!e)return`<p class="note" role="status">${i(t("loading"))}</p>`;if(!e.billing_enabled)return`<p class="note">${i(t("billingOff"))}</p>`;if(!o)return`<p class="note" role="status">${i(t("loading"))}</p>`;let a=o.period,s=o.snapshot||{};if(!a)return`<p class="note">${i(t(o.current?"noData":"noMonthData"))}</p>`;if(K(o))return dt({lang:n,t,billing:o,snap:s,period:a});let c=a.kind==="month_to_date",u=c?s.forecast?.bill:null,h=m(n,1,1),p=m(n,4,4),f=l=>l!=null?`<div class="qty">${h(l)} kWh</div>`:"",k=a.missing?.length?t("missing"):s.status==="stale_prices"&&c?t("stale"):s.status==="error"?t("error"):"",_=a.data_last&&a.data_last<E(a.first)?t("through",{date:$(n,a.data_last,{day:"numeric",month:"long"})}):"",v=c?s.change_vs_previous:null;if(!c){let l=lt(o,a.first);l&&a.total!=null&&(v=(a.total/l-1)*100)}let T=v!=null?t("vsPrevious",{pct:it(n,v)}):"",x=a.first,S=E(x),R=q(o.days,x,S),z=(o.days||[]).filter(l=>l.complete&&l.variable_incl_vat!=null),D=z.length&&!(o.days||[]).some(l=>l.complete&&l.variable_incl_vat==null)?z.reduce((l,d)=>l+d.variable_incl_vat,0)/z.length:null,j,M="",C;if(c){let l=a.total!=null&&u?.total?Math.min(100,Math.max(0,a.total/u.total*100)):null,d=o.current_prices||{};j=`
      <div class="sofar">
        <div class="label">${i(t("soFar"))}</div>
        <div class="value">${i(y(n,a.total))}</div>
        ${f(a.kwh)}
        <div class="sub">${i(_)}</div>
      </div>
      <div class="projected">
        <div class="label">${i(t("projected"))}</div>
        <div class="value">${i(y(n,u?.total))}</div>
        ${f(s.forecast?.projected_kwh)}
        <div class="sub"><span class="pill">${i(t("estimate"))}</span>${i(T)}</div>
      </div>`,l!=null&&(M=`<div class="meter" role="img" aria-label="${i(t("ofProjected",{pct:`${m(n,0)(l)} %`}))}"><span style="width:${l.toFixed(1)}%"></span></div>`),C=`
      <div><dt>${i(t("averageDaily"))}</dt><dd>${i(y(n,D))}<div class="sub">${i(t("energyOnly"))}</div></dd></div>
      <div><dt>${i(t("priceNow"))}</dt><dd>${d.total_variable_incl_vat!=null?`${p(d.total_variable_incl_vat)} <small>\u20AC/kWh</small>`:"\u2014"}${d.block?`<div class="sub">${i(t("block",{n:d.block}))}</div>`:""}</dd></div>
      <div><dt>${i(t("effective"))}</dt><dd>${a.effective_price!=null?`${p(a.effective_price)} <small>\u20AC/kWh</small>`:"\u2014"}<div class="sub">${i(t("allCharges"))}</div></dd></div>`}else{let l=a.kind==="month",d=l?o.actual_bills?.[x.slice(0,7)]??null:null,g="";if(d!=null){let b=a.total!=null?Math.round((d-a.total)*100)/100:null,w=b==null?"":b===0?t("actualMatches"):t("actualDiff",{diff:`${b>0?"+":"\u2212"}${m(n,2,2)(Math.abs(b))} \u20AC`}),J=b==null?"":b>0?"more":b<0?"less":"match";g=`<div class="qty actual"><span class="mark" aria-hidden="true"></span><span class="amount">${i(t("actual",{amount:y(n,d)}))}</span>${w?` \xB7 <span class="diff ${J}">${i(w)}</span>`:""}</div>`}j=`
      <div class="sofar">
        <div class="label">${i(t(l?"bill":"costSoFar"))}</div>
        <div class="value">${i(y(n,a.total))}</div>
        ${g}
        <div class="sub">${i([_,T].filter(Boolean).join(" \xB7 "))}</div>
      </div>
      <div class="projected">
        <div class="label">${i(t("consumption"))}</div>
        <div class="value">${h(a.kwh)} <small>kWh</small></div>
        <div class="sub">${i(t("daysComplete",{n:a.complete_days??0,total:a.days??0}))}</div>
      </div>`,C=`
      <div><dt>${i(t("averageDaily"))}</dt><dd>${i(y(n,D))}<div class="sub">${i(t("energyOnly"))}</div></dd></div>
      <div><dt>${i(t("effective"))}</dt><dd>${a.effective_price!=null?`${p(a.effective_price)} <small>\u20AC/kWh</small>`:"\u2014"}<div class="sub">${i(t("allCharges"))}</div></dd></div>
      <div><dt>${i(t("coverage"))}</dt><dd>${m(n,1)(a.coverage)} <small>%</small></dd></div>`}return X({lang:n,t,banner:k?`<p class="warn" role="status">${i(k)}</p>`:"",figures:j,extra:M,bars:R,facts:C})}function X({lang:n,t,banner:e,figures:o,extra:r,bars:a,facts:s,kwhMode:c=!1}){let u=a[0]?.date,h=a[a.length-1]?.date;return`
    ${e}
    <div class="figures">${o}</div>
    ${r}
    <div class="bars">
      <div class="plot" tabindex="0" role="group" aria-label="${i(t(c?"dailyKwh":"dailyCost"))}" aria-describedby="tip">${st(n,a,c)}</div>
      <div class="tip" id="tip" role="status" hidden></div>
      <div class="axis"><span>${i($(n,u))}</span><span>${i($(n,h))}</span></div>
    </div>
    <dl class="facts">${s}</dl>`}function dt({lang:n,t,billing:e,snap:o,period:r}){let a=r.kind==="month_to_date",s=r.first,c=E(s),u=q(e.days,s,c),h=m(n,1,1),p=m(n,4,4),f=(l,d,g)=>`<div><dt>${i(l)}</dt><dd>${d}${g?`<div class="sub">${i(g)}</div>`:""}</dd></div>`,k=(r.missing||[]).map(l=>{let d=t(`need_${l}`);return d===`need_${l}`?l:d}),_=o.status==="error"?`<p class="warn" role="status">${i(t("error"))}</p>`:`<p class="info" role="status">${i(k.length?t("missingFor",{list:ot(n,k)}):t("missing"))} <span>${i(t("missingHint"))}</span></p>`,v=r.categories?.supplier_energy??null,T=v!=null?`<div class="qty">${i(t("supplierEnergy"))} <span class="amount">${i(y(n,v))}</span> ${i(t("exclVat"))}</div>`:"",x=(e.days||[]).filter(l=>l.complete&&l.kwh!=null),S=x.length?x.reduce((l,d)=>l+d.kwh,0)/x.length:null,R=f(t("averageDaily"),S!=null?`${h(S)} <small>kWh</small>`:"\u2014",t("perDay")),z=f(t("coverage"),`${m(n,1)(r.coverage??0)} <small>%</small>`),D,j="",M="";if(a){let l=o.forecast?.projected_kwh,d=r.data_last&&r.data_last<c?t("through",{date:$(n,r.data_last,{day:"numeric",month:"long"})}):"";if(D=`
      <div class="sofar">
        <div class="label">${i(t("soFar"))}</div>
        <div class="value">${h(r.kwh)} <small>kWh</small></div>
        ${T}
        <div class="sub">${i(d)}</div>
      </div>
      ${l!=null?`<div class="projected">
        <div class="label">${i(t("projectedUse"))}</div>
        <div class="value">${h(l)} <small>kWh</small></div>
        <div class="sub"><span class="pill">${i(t("estimate"))}</span></div>
      </div>`:""}`,l){let w=Math.min(100,Math.max(0,r.kwh/l*100));j=`<div class="meter" role="img" aria-label="${i(t("ofProjectedUse",{pct:`${m(n,0)(w)} %`}))}"><span style="width:${w.toFixed(1)}%"></span></div>`}let g=e.current_prices||{},b=g.supplier_incl_vat??g.supplier_excl_vat;if(b!=null){let w=[g.supplier_period?.toUpperCase(),t(g.supplier_incl_vat!=null?"inclVat":"exclVat")];M=f(t("supplierPrice"),`${p(b)} <small>\u20AC/kWh</small>`,w.filter(Boolean).join(" \xB7 "))}}else{let l=r.kind==="month"?e.actual_bills?.[s.slice(0,7)]??null:null,d="";l!=null?d=`<div class="projected">
        <div class="label">${i(t("yourBill"))}</div>
        <div class="value actual">${i(y(n,l))}</div>
        ${r.kwh?`<div class="sub">${i(t("onYourBill",{price:p(l/r.kwh)}))}</div>`:""}
      </div>`:v!=null&&(d=`<div class="projected">
        <div class="label">${i(t("supplierEnergy"))}</div>
        <div class="value">${i(y(n,v))}</div>
        <div class="sub">${i(t("exclVat"))}</div>
      </div>`),D=`
      <div class="sofar">
        <div class="label">${i(t("consumption"))}</div>
        <div class="value">${h(r.kwh)} <small>kWh</small></div>
        ${l!=null?T:""}
        <div class="sub">${i(t("daysComplete",{n:r.complete_days??0,total:r.days??0}))}</div>
      </div>
      ${d}`,v!=null&&r.kwh&&(M=f(t("supplierPrice"),`${p(v/r.kwh)} <small>\u20AC/kWh</small>`,t("monthAverage")))}let C=[R,M,z].filter(Boolean).join("");return X({lang:n,t,banner:_,figures:D,extra:j,bars:u,facts:C,kwhMode:!0})}var ut='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 16.58 10.83 12l4.58-4.59L14 6l-6 6 6 6z"/></svg>',pt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.59 16.58 13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>',W=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._meter=void 0,this._billing=null,this._error=null,this._loadedAt=0,this._month=null,this._seq=0,this._busy=!1,this.shadowRoot.addEventListener("click",t=>this._onClick(t))}static getConfigForm(){return{schema:[{name:"entry_id",selector:{config_entry:{integration:L}}},{name:"title",selector:{text:{}}}],computeLabel:(t,e,o)=>{let r=A(o?.locale?.language||o?.language);return t.name==="entry_id"?r("entry"):r("titleLabel")}}}static getStubConfig(){return{}}setConfig(t){this._config={...t||{}},this._meter=void 0,this._billing=null,this._loadedAt=0,this._month=null,this._render(),this._hass&&this._load()}set hass(t){let e=!this._hass;this._hass=t,(e||Date.now()-this._loadedAt>tt)&&this._load()}getCardSize(){return 5}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){this._subscribe()}disconnectedCallback(){this._dayDialog?.close(),this._unsub?.(),this._unsub=null}async _subscribe(){if(!(this._unsub||!this._hass?.connection))try{this._unsub=await this._hass.connection.subscribeMessage(()=>this._load(),{type:`${L}/subscribe`})}catch{}}get _lang(){return this._hass?.locale?.language||this._hass?.language||"en"}get _currentMonth(){return P(I())}get _shownMonth(){return this._month||this._currentMonth}get _firstMonth(){let t=this._billing?.months;if(t?.length)return`${t[0].month}-01`;let e=this._meter?.earliest_allowed;return e?P(e):this._currentMonth}get _bars(){let t=this._billing?.period;return t?q(this._billing.days,t.first,E(t.first)):[]}_bindPlot(){let t=this.shadowRoot.querySelector(".plot");t&&(this._active=null,t.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;let o=e.target.closest?.(".col[data-i]");o&&this._showDay(Number(o.dataset.i))}),t.addEventListener("pointerleave",()=>this._showDay(null)),t.addEventListener("blur",()=>this._showDay(null)),t.addEventListener("focus",()=>{this._active==null&&nt(t)&&this._showDay(this._lastWithData())}),t.addEventListener("keydown",e=>this._onPlotKey(e)),t.addEventListener("click",e=>{let o=e.target.closest?.(".col[data-i]");o&&this._openDay(Number(o.dataset.i))}))}async _openDay(t){let e=this._bars[t];if(!e||e.value===void 0||!this._meter)return;try{if(!customElements.get(G)){let r=new URL(import.meta.url);await import(new URL(`${et}${r.search}`,r).href)}}catch{return}this._dayDialog?.close();let o=document.createElement(G);o.addEventListener("closed",()=>{this._dayDialog===o&&(this._dayDialog=null),this.shadowRoot.querySelector(".plot")?.focus({preventScroll:!0})}),this._dayDialog=o,o.open({hass:this._hass,meter:this._meter,date:e.date,narrow:window.innerWidth<720})}_lastWithData(){let t=this._bars;for(let e=t.length-1;e>=0;e--)if(t[e].value!==void 0)return e;return null}_onPlotKey(t){let o=this._bars.map((s,c)=>s.value===void 0?-1:c).filter(s=>s>=0);if(!o.length)return;let r=o.indexOf(this._active),a;if(t.key==="ArrowRight")a=o[Math.min(o.length-1,r+1)];else if(t.key==="ArrowLeft")a=o[r<0?o.length-1:Math.max(0,r-1)];else if(t.key==="Home")a=o[0];else if(t.key==="End")a=o.at(-1);else if(t.key==="Escape")a=null;else if((t.key==="Enter"||t.key===" ")&&this._active!=null){t.preventDefault(),this._openDay(this._active);return}else return;t.preventDefault(),this._showDay(a)}_showDay(t){let e=this.shadowRoot,o=e.querySelector(".tip"),r=e.querySelector(".plot");if(!o||!r)return;e.querySelector(".col.active")?.classList.remove("active");let a=t==null?null:this._bars[t],s=rt(this._lang,A(this._lang),a,K(this._billing));if(this._active=s?t:null,!s){o.hidden=!0;return}let c=r.querySelector(`.col[data-i="${t}"]`);c?.classList.add("active"),o.textContent=s,o.hidden=!1;let u=r.clientWidth||1,h=c?c.offsetLeft+c.offsetWidth/2:u/2,p=o.offsetWidth/2;o.style.left=`${Math.min(Math.max(h,p),Math.max(p,u-p))}px`}_onClick(t){let e=t.target.closest?.("button[data-step]");if(e&&!e.disabled){let r=F(this._shownMonth,Number(e.dataset.step));this._month=r>=this._currentMonth?null:r,this._restoreFocus=t.detail===0?e.dataset.step:null,this._load();return}t.target.closest?.("a.link")&&(t.preventDefault(),history.pushState(null,"",H),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}async _load(){if(!this._hass)return;let t=++this._seq;this._busy=!0,this._loadedAt=Date.now(),this._billing&&this._render();let e=this._meter,o=null,r=null;try{let{meters:a}=await this._hass.callWS({type:`${L}/meters`});if(e=a.find(s=>s.entry_id===this._config.entry_id)||a.find(s=>s.billing_enabled)||a[0]||null,e?.billing_enabled){let s=this._shownMonth,c=s===this._currentMonth,u=e.latest_day,h=u&&u<E(s)?u:E(s),p=u&&u>=s,f=await this._hass.callWS({type:`${L}/billing`,entry_id:e.entry_id,start:s,end:p?h:s});o=f.enabled?{...f,current:c}:null,o&&!p&&(o.period=null)}}catch(a){r=a?.message||String(a)}t===this._seq&&(this._meter=e,this._billing=o,this._error=r,this._busy=!1,this._render(),this._subscribe())}_render(){let t=A(this._lang),e=this._lang,o=this._shownMonth,r=this._config.title||t("title"),a=ct({lang:e,t,meter:this._meter,billing:this._billing,error:this._error}),s=!!this._hass?.panels?.["moj-elektro"],c=!!this._meter?.billing_enabled,u=!c||o<=this._firstMonth,h=!c||o>=this._currentMonth,p=$(e,o,{month:"long",year:"numeric"});if(this.shadowRoot.innerHTML=`<style>${at}</style>
      <ha-card>
        <div class="head">
          <h2 class="title">${i(r)}</h2>
          ${c?`<div class="nav">
            <button type="button" data-step="-1" aria-label="${i(t("previousMonth"))}" title="${i(t("previousMonth"))}"${u?" disabled":""}>${ut}</button>
            <span class="month" aria-live="polite">${i(p)}</span>
            <button type="button" data-step="1" aria-label="${i(t("nextMonth"))}" title="${i(t("nextMonth"))}"${h?" disabled":""}>${pt}</button>
          </div>`:""}
        </div>
        <div class="${this._busy&&this._billing?"loading":""}">${a}</div>
        ${c?`<p class="foot"><span>${i(t("delayed"))}</span>${s?`<a class="link" href="${H}">${i(t("details"))}</a>`:""}</p>`:""}
      </ha-card>`,this._bindPlot(),this._restoreFocus){let f=[...this.shadowRoot.querySelectorAll("button[data-step]")];(f.find(_=>_.dataset.step===this._restoreFocus&&!_.disabled)||f.find(_=>!_.disabled))?.focus({preventScroll:!0}),this._busy||(this._restoreFocus=null)}}};customElements.get(N)||customElements.define(N,W);var Z=A(typeof navigator<"u"?navigator.language:"en");window.customCards=window.customCards||[];window.customCards.some(n=>n.type===N)||window.customCards.push({type:N,name:Z("name"),description:Z("description"),preview:!0,documentationURL:"https://github.com/astritzeqiri/moj-elektro-plus-ha/blob/main/docs/dashboard.md"});export{A as cardStrings,q as dailyBars,rt as dayText,ct as renderCardBody};
