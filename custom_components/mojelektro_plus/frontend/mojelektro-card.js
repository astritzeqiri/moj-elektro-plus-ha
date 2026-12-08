/* Moj Elektro Plus dashboard card. Source: frontend/src (MIT). Built with esbuild. */
var H=a=>String(a).padStart(2,"0");function B(a){return`${a.getUTCFullYear()}-${H(a.getUTCMonth()+1)}-${H(a.getUTCDate())}`}function O(a){let[t,e,n]=a.split("-").map(Number);return new Date(Date.UTC(t,e-1,n))}function W(a,t){let e=O(a);return e.setUTCDate(e.getUTCDate()+t),B(e)}function F(a){return`${a.slice(0,7)}-01`}function A(a,t){let e=O(F(a));return e.setUTCMonth(e.getUTCMonth()+t),B(e)}function I(a=new Date){let t=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Ljubljana",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(a),e=n=>t.find(r=>r.type===n).value;return`${e("year")}-${e("month")}-${e("day")}`}function i(a){return String(a??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function v(a,t=2,e=0){let n=new Intl.NumberFormat(a==="sl"?"sl-SI":"en-GB",{minimumFractionDigits:e,maximumFractionDigits:t});return r=>r==null||Number.isNaN(r)?"\u2014":n.format(r)}function tt(a){return a==="sl"?"sl-SI":"en-GB"}function T(a,t,e={day:"numeric",month:"short"}){let[n,r,o]=t.split("-").map(Number);return new Intl.DateTimeFormat(tt(a),{timeZone:"UTC",...e}).format(new Date(Date.UTC(n,r-1,o)))}var N="mojelektro_plus",R="mojelektro-plus-card",G="/moj-elektro",et=900*1e3,K="mojelektro-plus-day-dialog",at="mojelektro-day.js",Y={en:{name:"Moj Elektro: this month",description:"This month's electricity cost so far, the projected bill, daily costs and the current price.",title:"Electricity",soFar:"So far",projected:"Projected bill",through:"data through {date}",vsPrevious:"{pct} vs last month",estimate:"Estimate",ofProjected:"{pct} of the projected bill",dailyCost:"Daily cost incl. VAT, energy-dependent charges",notPriced:"not priced",consumption:"Consumption",priceNow:"Price now",block:"block {n}",effective:"Effective price",allCharges:"all charges",missing:"Some prices are missing, so totals are not shown.",stale:"Prices could not be refreshed for over a week.",fallback:"Prices could not be refreshed; calculated with prices from {date}.",error:"Costs could not be calculated.",noData:"No readings this month yet. Moj Elektro publishes them with a delay.",billingOff:"Electricity costs are off. Turn on Electricity billing in the integration's options.",noMeter:"No Moj Elektro Plus meter found.",loading:"Loading\u2026",details:"Details",delayed:"Delayed data, not live",entry:"Meter",titleLabel:"Title",bill:"Bill",costSoFar:"Cost so far",averageDaily:"Average per day",energyOnly:"energy-dependent",coverage:"Readings",daysComplete:"{n} of {total} days",previousMonth:"Previous month",actual:"Your bill {amount}",actualDiff:"{diff} vs calculated",actualMatches:"matches",nextMonth:"Next month",noMonthData:"No readings for this month.",missingFor:"Totals need {list}.",missingHint:"Add them in the integration's Electricity billing options.",need_supplier_tariff:"supplier prices",need_dynamic_prices:"market prices",need_network_tariff:"the network tariff",need_network_blocks:"time blocks",need_contributions:"contributions and excise duty",need_vat:"VAT",need_contracted_power:"your contracted power",need_contribution_power:"the contribution billing power",dailyKwh:"Daily consumption",projectedUse:"Projected use",ofProjectedUse:"{pct} of the projected use",supplierEnergy:"Supplier energy",supplierPrice:"Supplier price",exclVat:"excl. VAT",inclVat:"incl. VAT",monthAverage:"month average, excl. VAT",yourBill:"Your bill",onYourBill:"{price} \u20AC/kWh on your bill",perDay:"complete days",averageShort:"avg"},sl:{name:"Moj Elektro: ta mesec",description:"Stro\u0161ek elektrike ta mesec do zdaj, napoved ra\u010Duna, dnevni stro\u0161ki in trenutna cena.",title:"Elektrika",soFar:"Do zdaj",projected:"Napoved ra\u010Duna",through:"podatki do {date}",vsPrevious:"{pct} glede na prej\u0161nji mesec",estimate:"Ocena",ofProjected:"{pct} napovedanega ra\u010Duna",dailyCost:"Dnevni stro\u0161ek z DDV, postavke odvisne od porabe",notPriced:"brez cene",consumption:"Poraba",priceNow:"Cena zdaj",block:"blok {n}",effective:"Povpre\u010Dna cena",allCharges:"vse postavke",missing:"Nekatere cene manjkajo, zato zneski niso prikazani.",stale:"Cen ve\u010D kot teden dni ni bilo mogo\u010De osve\u017Eiti.",fallback:"Cen ni bilo mogo\u010De osve\u017Eiti; izra\u010Dun s cenami z dne {date}.",error:"Stro\u0161kov ni bilo mogo\u010De izra\u010Dunati.",noData:"Ta mesec \u0161e ni meritev. Moj Elektro jih objavi z zamikom.",billingOff:"Stro\u0161ki elektrike so izklopljeni. Vklopite obra\u010Dun elektrike v mo\u017Enostih integracije.",noMeter:"Ni najdenega \u0161tevca Moj Elektro Plus.",loading:"Nalaganje \u2026",details:"Podrobnosti",delayed:"Podatki z zamikom, ne v \u017Eivo",entry:"\u0160tevec",titleLabel:"Naslov",bill:"Ra\u010Dun",costSoFar:"Stro\u0161ek do zdaj",averageDaily:"Povpre\u010Dno na dan",energyOnly:"odvisno od porabe",coverage:"Meritve",daysComplete:"{n} od {total} dni",previousMonth:"Prej\u0161nji mesec",actual:"Va\u0161 ra\u010Dun {amount}",actualDiff:"{diff} glede na izra\u010Dun",actualMatches:"se ujema",nextMonth:"Naslednji mesec",noMonthData:"Za ta mesec ni meritev.",missingFor:"Za zneske manjka: {list}.",missingHint:"Dodajte v mo\u017Enostih obra\u010Duna elektrike v integraciji.",need_supplier_tariff:"cene dobavitelja",need_dynamic_prices:"borzne cene",need_network_tariff:"omre\u017Enina",need_network_blocks:"\u010Dasovni bloki",need_contributions:"prispevki in tro\u0161arina",need_vat:"DDV",need_contracted_power:"dogovorjena mo\u010D",need_contribution_power:"obra\u010Dunska mo\u010D za prispevek",dailyKwh:"Dnevna poraba",projectedUse:"Napoved porabe",ofProjectedUse:"{pct} napovedane porabe",supplierEnergy:"Energija dobavitelja",supplierPrice:"Cena dobavitelja",exclVat:"brez DDV",inclVat:"z DDV",monthAverage:"povpre\u010Dje meseca, brez DDV",yourBill:"Va\u0161 ra\u010Dun",onYourBill:"{price} \u20AC/kWh po va\u0161em ra\u010Dunu",perDay:"celi dnevi",averageShort:"povpr."}};function q(a){let t=Y[String(a||"").toLowerCase().startsWith("sl")?"sl":"en"];return(e,n={})=>String(t[e]??Y.en[e]??e).replace(/\{(\w+)\}/g,(r,o)=>n[o]??`{${o}}`)}var nt=`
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
.foot[hidden] { display: none; }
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
.share-text { margin-top: 4px; font-size: 12px; color: var(--secondary-text-color); font-variant-numeric: tabular-nums; }
.meter { margin: 14px 0 4px; height: 6px; border-radius: 3px; background: var(--divider-color, rgba(0,0,0,.12)); overflow: hidden; }
.meter span { display: block; height: 100%; border-radius: 3px; background: var(--energy-grid-consumption-color, #488fc2); }
.bars { margin-top: 14px; position: relative; }
.plot {
  display: flex; align-items: flex-end; gap: 2px; height: 72px; border-radius: 4px;
  outline: none; touch-action: pan-y;
}
.plot:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 4px; }
.col { flex: 1 1 0; min-width: 0; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
.col .bar { display: block; width: 100%; border-radius: 3px 3px 0 0; transition: opacity 0.15s ease-out; background: var(--energy-grid-consumption-color, #488fc2); }
.col .bar.gap { height: 6px; background: var(--disabled-text-color, #bdbdbd); }
.col .bar.day { height: 2px; border-radius: 1px; background: var(--disabled-text-color, #bdbdbd); opacity: 0.35; }
.col[data-i] { cursor: pointer; }
.plot { position: relative; }
.plot:has(.col.active) .col:not(.active) .bar { opacity: 0.45; }
.avg {
  position: absolute; left: 0; right: 0; height: 0; z-index: 1; pointer-events: none;
  border-top: 1px dashed rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.5);
}
.avg span {
  position: absolute; right: 0; bottom: 2px; padding: 0 4px; border-radius: 4px;
  font-size: 10px; line-height: 14px; font-weight: 500; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: var(--primary-text-color); background: var(--ha-card-background, var(--card-background-color, #fff));
}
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
@media (prefers-reduced-motion: reduce) { .loading, .col .bar { transition: none; } }
@container (max-width: 300px) { .value { font-size: 26px; } .facts { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
`;function _(a,t){return t==null?"\u2014":`${v(a,2,2)(t)} \u20AC`}function ot(a){try{return a.matches(":focus-visible")}catch{return!0}}function it(a,t){try{return new Intl.ListFormat(a,{type:"conjunction"}).format(t)}catch{return t.join(", ")}}function rt(a,t){return`${t>0?"+":""}${v(a,1)(t)} %`}function U(a,t,e){let n=new Map((a||[]).map(o=>[o.date,o])),r=[];for(let o=t;o<=e;o=W(o,1)){let s=n.get(o);r.push({date:o,value:s?s.variable_incl_vat:void 0,kwh:s?s.kwh:void 0,complete:!!s?.complete})}return r}function st(a,t,e,n=!1){if(!e||e.value===void 0)return"";let r=T(a,e.date,{weekday:"short",day:"numeric",month:"short"}),o=e.kwh==null?"":`${v(a,1,1)(e.kwh)} kWh`;if(n&&e.value===null)return`${r}: ${o||t("notPriced")}`;let s=e.value===null?t("notPriced"):_(a,e.value);return`${r}: ${s}${o?` \xB7 ${o}`:""}`}function X(a){return a?.period?.total==null}function lt(a,t,e,n=!1){if(!e.length)return"";n&&(e=e.map(l=>l.value===void 0?l:{...l,value:l.kwh??null}));let r=Math.max(...e.map(l=>l.value||0),.01),o=v(a,0),s=l=>`calc((100% - 14px) * ${(l/r).toFixed(4)})`,d=e.filter(l=>l.complete&&l.value!=null),u=d.length>1?d.reduce((l,g)=>l+g.value,0)/d.length:null,f=u==null?"":n?`${v(a,1,1)(u)} kWh`:_(a,u);return(u==null?"":`<div class="avg" style="bottom:${s(u)}" aria-hidden="true"><span>${i(t("averageShort"))} ${i(f)}</span></div>`)+e.map((l,g)=>{if(l.value===void 0)return'<div class="col"><span class="bar day"></span></div>';let k=l.kwh==null||n?"":`<span class="kwh">${i(o(l.kwh))}</span>`;return l.value===null?`<div class="col" data-i="${g}">${k}<span class="bar gap"></span></div>`:`<div class="col" data-i="${g}">${k}<span class="bar" style="height:max(3px, ${s(l.value)})"></span></div>`}).join("")}function C(a){return W(A(a,1),-1)}function ct(a,t){let e=A(t,-1).slice(0,7);return(a.months||[]).find(n=>n.month===e)?.total??null}function dt({lang:a,t,meter:e,billing:n,error:r}){if(r)return`<p class="warn" role="alert">${i(r)}</p>`;if(e===null)return`<p class="note">${i(t("noMeter"))}</p>`;if(!e)return`<p class="note" role="status">${i(t("loading"))}</p>`;if(!e.billing_enabled)return`<p class="note">${i(t("billingOff"))}</p>`;if(!n)return`<p class="note" role="status">${i(t("loading"))}</p>`;let o=n.period,s=n.snapshot||{};if(!o)return`<p class="note">${i(t(n.current?"noData":"noMonthData"))}</p>`;if(X(n))return ut({lang:a,t,billing:n,snap:s,period:o});let d=o.kind==="month_to_date",u=d?s.forecast?.bill:null,f=v(a,1,1),h=v(a,4,4),l=c=>c!=null?`<div class="qty">${f(c)} kWh</div>`:"",g=n.tariff?.fallback_from,k=o.missing?.length?t("missing"):g&&o.data_last>g?t("fallback",{date:T(a,g,{day:"numeric",month:"long"})}):s.status==="stale_prices"&&d?t("stale"):s.status==="error"?t("error"):"",b=o.data_last&&o.data_last<C(o.first)?t("through",{date:T(a,o.data_last,{day:"numeric",month:"long"})}):"",$=d?s.change_vs_previous:null;if(!d){let c=ct(n,o.first);c&&o.total!=null&&($=(o.total/c-1)*100)}let D=$!=null?t("vsPrevious",{pct:rt(a,$)}):"",j=o.first,w=C(j),S=U(n.days,j,w),y=(n.days||[]).filter(c=>c.complete&&c.variable_incl_vat!=null),E=y.length&&!(n.days||[]).some(c=>c.complete&&c.variable_incl_vat==null)?y.reduce((c,m)=>c+m.variable_incl_vat,0)/y.length:null,z,P="",p;if(d){let c=o.total!=null&&u?.total?Math.min(100,Math.max(0,o.total/u.total*100)):null,m=n.current_prices||{};if(z=`
      <div class="sofar">
        <div class="label">${i(t("soFar"))}</div>
        <div class="value">${i(_(a,o.total))}</div>
        ${l(o.kwh)}
        <div class="sub">${i(b)}</div>
      </div>
      <div class="projected">
        <div class="label">${i(t("projected"))}</div>
        <div class="value">${i(_(a,u?.total))}</div>
        ${l(s.forecast?.projected_kwh)}
        <div class="sub"><span class="pill">${i(t("estimate"))}</span>${i(D)}</div>
      </div>`,c!=null){let M=t("ofProjected",{pct:`${v(a,0)(c)} %`});P=`<div class="meter" role="img" aria-label="${i(M)}"><span style="width:${c.toFixed(1)}%"></span></div><div class="share-text" aria-hidden="true">${i(M)}</div>`}p=`
      <div><dt>${i(t("averageDaily"))}</dt><dd>${i(_(a,E))}<div class="sub">${i(t("energyOnly"))}</div></dd></div>
      <div><dt>${i(t("priceNow"))}</dt><dd>${m.total_variable_incl_vat!=null?`${h(m.total_variable_incl_vat)} <small>\u20AC/kWh</small>`:"\u2014"}${m.block?`<div class="sub">${i(t("block",{n:m.block}))}</div>`:""}</dd></div>
      <div><dt>${i(t("effective"))}</dt><dd>${o.effective_price!=null?`${h(o.effective_price)} <small>\u20AC/kWh</small>`:"\u2014"}<div class="sub">${i(t("allCharges"))}</div></dd></div>`}else{let c=o.kind==="month",m=c?n.actual_bills?.[j.slice(0,7)]??null:null,M="";if(m!=null){let x=o.total!=null?Math.round((m-o.total)*100)/100:null,L=x==null?"":x===0?t("actualMatches"):t("actualDiff",{diff:`${x>0?"+":"\u2212"}${v(a,2,2)(Math.abs(x))} \u20AC`}),Q=x==null?"":x>0?"more":x<0?"less":"match";M=`<div class="qty actual"><span class="mark" aria-hidden="true"></span><span class="amount">${i(t("actual",{amount:_(a,m)}))}</span>${L?` \xB7 <span class="diff ${Q}">${i(L)}</span>`:""}</div>`}z=`
      <div class="sofar">
        <div class="label">${i(t(c?"bill":"costSoFar"))}</div>
        <div class="value">${i(_(a,o.total))}</div>
        ${M}
        <div class="sub">${i([b,D].filter(Boolean).join(" \xB7 "))}</div>
      </div>
      <div class="projected">
        <div class="label">${i(t("consumption"))}</div>
        <div class="value">${f(o.kwh)} <small>kWh</small></div>
        <div class="sub">${i(t("daysComplete",{n:o.complete_days??0,total:o.days??0}))}</div>
      </div>`,p=`
      <div><dt>${i(t("averageDaily"))}</dt><dd>${i(_(a,E))}<div class="sub">${i(t("energyOnly"))}</div></dd></div>
      <div><dt>${i(t("effective"))}</dt><dd>${o.effective_price!=null?`${h(o.effective_price)} <small>\u20AC/kWh</small>`:"\u2014"}<div class="sub">${i(t("allCharges"))}</div></dd></div>
      <div><dt>${i(t("coverage"))}</dt><dd>${v(a,1)(o.coverage)} <small>%</small></dd></div>`}return J({lang:a,t,banner:k?`<p class="warn" role="status">${i(k)}</p>`:"",figures:z,extra:P,bars:S,facts:p})}function J({lang:a,t,banner:e,figures:n,extra:r,bars:o,facts:s,kwhMode:d=!1}){let u=o[0]?.date,f=o[o.length-1]?.date;return`
    ${e}
    <div class="figures">${n}</div>
    ${r}
    <div class="bars">
      <div class="plot" tabindex="0" role="group" aria-label="${i(t(d?"dailyKwh":"dailyCost"))}" aria-describedby="tip">${lt(a,t,o,d)}</div>
      <div class="tip" id="tip" role="status" hidden></div>
      <div class="axis"><span>${i(T(a,u))}</span><span>${i(T(a,f))}</span></div>
    </div>
    <dl class="facts">${s}</dl>`}function ut({lang:a,t,billing:e,snap:n,period:r}){let o=r.kind==="month_to_date",s=r.first,d=C(s),u=U(e.days,s,d),f=v(a,1,1),h=v(a,4,4),l=(p,c,m)=>`<div><dt>${i(p)}</dt><dd>${c}${m?`<div class="sub">${i(m)}</div>`:""}</dd></div>`,g=(r.missing||[]).map(p=>{let c=t(`need_${p}`);return c===`need_${p}`?p:c}),k=n.status==="error"?`<p class="warn" role="status">${i(t("error"))}</p>`:`<p class="info" role="status">${i(g.length?t("missingFor",{list:it(a,g)}):t("missing"))} <span>${i(t("missingHint"))}</span></p>`,b=r.categories?.supplier_energy??null,$=b!=null?`<div class="qty">${i(t("supplierEnergy"))} <span class="amount">${i(_(a,b))}</span> ${i(t("exclVat"))}</div>`:"",D=(e.days||[]).filter(p=>p.complete&&p.kwh!=null),j=D.length?D.reduce((p,c)=>p+c.kwh,0)/D.length:null,w=l(t("averageDaily"),j!=null?`${f(j)} <small>kWh</small>`:"\u2014",t("perDay")),S=l(t("coverage"),`${v(a,1)(r.coverage??0)} <small>%</small>`),y,E="",z="";if(o){let p=n.forecast?.projected_kwh,c=r.data_last&&r.data_last<d?t("through",{date:T(a,r.data_last,{day:"numeric",month:"long"})}):"";if(y=`
      <div class="sofar">
        <div class="label">${i(t("soFar"))}</div>
        <div class="value">${f(r.kwh)} <small>kWh</small></div>
        ${$}
        <div class="sub">${i(c)}</div>
      </div>
      ${p!=null?`<div class="projected">
        <div class="label">${i(t("projectedUse"))}</div>
        <div class="value">${f(p)} <small>kWh</small></div>
        <div class="sub"><span class="pill">${i(t("estimate"))}</span></div>
      </div>`:""}`,p){let x=Math.min(100,Math.max(0,r.kwh/p*100)),L=t("ofProjectedUse",{pct:`${v(a,0)(x)} %`});E=`<div class="meter" role="img" aria-label="${i(L)}"><span style="width:${x.toFixed(1)}%"></span></div><div class="share-text" aria-hidden="true">${i(L)}</div>`}let m=e.current_prices||{},M=m.supplier_incl_vat??m.supplier_excl_vat;if(M!=null){let x=[m.supplier_period?.toUpperCase(),t(m.supplier_incl_vat!=null?"inclVat":"exclVat")];z=l(t("supplierPrice"),`${h(M)} <small>\u20AC/kWh</small>`,x.filter(Boolean).join(" \xB7 "))}}else{let p=r.kind==="month"?e.actual_bills?.[s.slice(0,7)]??null:null,c="";p!=null?c=`<div class="projected">
        <div class="label">${i(t("yourBill"))}</div>
        <div class="value actual">${i(_(a,p))}</div>
        ${r.kwh?`<div class="sub">${i(t("onYourBill",{price:h(p/r.kwh)}))}</div>`:""}
      </div>`:b!=null&&(c=`<div class="projected">
        <div class="label">${i(t("supplierEnergy"))}</div>
        <div class="value">${i(_(a,b))}</div>
        <div class="sub">${i(t("exclVat"))}</div>
      </div>`),y=`
      <div class="sofar">
        <div class="label">${i(t("consumption"))}</div>
        <div class="value">${f(r.kwh)} <small>kWh</small></div>
        ${p!=null?$:""}
        <div class="sub">${i(t("daysComplete",{n:r.complete_days??0,total:r.days??0}))}</div>
      </div>
      ${c}`,b!=null&&r.kwh&&(z=l(t("supplierPrice"),`${h(b/r.kwh)} <small>\u20AC/kWh</small>`,t("monthAverage")))}let P=[w,z,S].filter(Boolean).join("");return J({lang:a,t,banner:k,figures:y,extra:E,bars:u,facts:P,kwhMode:!0})}var pt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.41 16.58 10.83 12l4.58-4.59L14 6l-6 6 6 6z"/></svg>',ht='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.59 16.58 13.17 12 8.59 7.41 10 6l6 6-6 6z"/></svg>',V=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._config={},this._meter=void 0,this._billing=null,this._error=null,this._loadedAt=0,this._month=null,this._seq=0,this._busy=!1,this.shadowRoot.addEventListener("click",t=>this._onClick(t))}static getConfigForm(){return{schema:[{name:"entry_id",selector:{config_entry:{integration:N}}},{name:"title",selector:{text:{}}}],computeLabel:(t,e,n)=>{let r=q(n?.locale?.language||n?.language);return t.name==="entry_id"?r("entry"):r("titleLabel")}}}static getStubConfig(){return{}}setConfig(t){this._config={...t||{}},this._meter=void 0,this._billing=null,this._loadedAt=0,this._month=null,this._render(),this._hass&&this._load()}set hass(t){let e=!this._hass;this._hass=t,(e||Date.now()-this._loadedAt>et)&&this._load()}getCardSize(){return 5}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){this._subscribe()}disconnectedCallback(){this._dayDialog?.close(),this._unsub?.(),this._unsub=null}async _subscribe(){if(!(this._unsub||!this._hass?.connection))try{this._unsub=await this._hass.connection.subscribeMessage(()=>this._load(),{type:`${N}/subscribe`})}catch{}}get _lang(){return this._hass?.locale?.language||this._hass?.language||"en"}get _currentMonth(){return F(I())}get _shownMonth(){return this._month||this._currentMonth}get _firstMonth(){let t=this._billing?.months;if(t?.length)return`${t[0].month}-01`;let e=this._meter?.earliest_allowed;return e?F(e):this._currentMonth}get _bars(){let t=this._billing?.period;return t?U(this._billing.days,t.first,C(t.first)):[]}_bindPlot(){let t=this.shadowRoot.querySelector(".plot");t&&(this._active=null,t.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;let n=e.target.closest?.(".col[data-i]");n&&this._showDay(Number(n.dataset.i))}),t.addEventListener("pointerleave",()=>this._showDay(null)),t.addEventListener("blur",()=>this._showDay(null)),t.addEventListener("focus",()=>{this._active==null&&ot(t)&&this._showDay(this._lastWithData())}),t.addEventListener("keydown",e=>this._onPlotKey(e)),t.addEventListener("click",e=>{let n=e.target.closest?.(".col[data-i]");n&&this._openDay(Number(n.dataset.i))}))}async _openDay(t){let e=this._bars[t];if(!e||e.value===void 0||!this._meter)return;try{if(!customElements.get(K)){let r=new URL(import.meta.url);await import(new URL(`${at}${r.search}`,r).href)}}catch{return}this._dayDialog?.close();let n=document.createElement(K);n.addEventListener("closed",()=>{this._dayDialog===n&&(this._dayDialog=null),this.shadowRoot.querySelector(".plot")?.focus({preventScroll:!0})}),this._dayDialog=n,n.open({hass:this._hass,meter:this._meter,date:e.date,narrow:window.innerWidth<720})}_lastWithData(){let t=this._bars;for(let e=t.length-1;e>=0;e--)if(t[e].value!==void 0)return e;return null}_onPlotKey(t){let n=this._bars.map((s,d)=>s.value===void 0?-1:d).filter(s=>s>=0);if(!n.length)return;let r=n.indexOf(this._active),o;if(t.key==="ArrowRight")o=n[Math.min(n.length-1,r+1)];else if(t.key==="ArrowLeft")o=n[r<0?n.length-1:Math.max(0,r-1)];else if(t.key==="Home")o=n[0];else if(t.key==="End")o=n.at(-1);else if(t.key==="Escape")o=null;else if((t.key==="Enter"||t.key===" ")&&this._active!=null){t.preventDefault(),this._openDay(this._active);return}else return;t.preventDefault(),this._showDay(o)}_showDay(t){let e=this.shadowRoot,n=e.querySelector(".tip"),r=e.querySelector(".plot");if(!n||!r)return;e.querySelector(".col.active")?.classList.remove("active");let o=t==null?null:this._bars[t],s=st(this._lang,q(this._lang),o,X(this._billing));if(this._active=s?t:null,!s){n.hidden=!0;return}let d=r.querySelector(`.col[data-i="${t}"]`);d?.classList.add("active"),n.textContent=s,n.hidden=!1;let u=r.clientWidth||1,f=d?d.offsetLeft+d.offsetWidth/2:u/2,h=n.offsetWidth/2;n.style.left=`${Math.min(Math.max(f,h),Math.max(h,u-h))}px`}_onClick(t){let e=t.target.closest?.("button[data-step]");if(e&&!e.disabled){let r=A(this._shownMonth,Number(e.dataset.step));this._month=r>=this._currentMonth?null:r,this._restoreFocus=t.detail===0?e.dataset.step:null,this._load();return}t.target.closest?.("a.link")&&(t.preventDefault(),history.pushState(null,"",G),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}})))}async _load(){if(!this._hass)return;let t=++this._seq;this._busy=!0,this._loadedAt=Date.now(),this._billing&&this._render();let e=this._meter,n=null,r=null;try{let{meters:o}=await this._hass.callWS({type:`${N}/meters`});if(e=o.find(s=>s.entry_id===this._config.entry_id)||o.find(s=>s.billing_enabled)||o[0]||null,e?.billing_enabled){let s=this._shownMonth,d=s===this._currentMonth,u=e.latest_day,f=u&&u<C(s)?u:C(s),h=u&&u>=s,l=await this._hass.callWS({type:`${N}/billing`,entry_id:e.entry_id,start:s,end:h?f:s});n=l.enabled?{...l,current:d}:null,n&&!h&&(n.period=null)}}catch(o){r=o?.message||String(o)}t===this._seq&&(this._meter=e,this._billing=n,this._error=r,this._busy=!1,this._render(),this._subscribe())}_render(){let t=q(this._lang),e=this._lang,n=this._shownMonth,r=this._config.title||t("title"),o=dt({lang:e,t,meter:this._meter,billing:this._billing,error:this._error}),s=!!this._hass?.panels?.["moj-elektro"],d=!!this._meter?.billing_enabled,u=!d||n<=this._firstMonth,f=!d||n>=this._currentMonth,h=T(e,n,{month:"long",year:"numeric"});if(!this._parts){this.shadowRoot.innerHTML=`<style>${nt}</style>
        <ha-card><div class="head"></div><div class="body"></div><p class="foot"></p></ha-card>`;let w=S=>this.shadowRoot.querySelector(S);this._parts={head:w(".head"),body:w(".body"),foot:w(".foot")}}let{head:l,body:g,foot:k}=this._parts;this._busy&&this.offsetHeight?this.style.minHeight=`${this.offsetHeight}px`:this.style.minHeight="";let b=`${r}|${d}|${e}`;this._headKey!==b&&(this._headKey=b,l.innerHTML=`
          <h2 class="title">${i(r)}</h2>
          ${d?`<div class="nav">
            <button type="button" data-step="-1" aria-label="${i(t("previousMonth"))}" title="${i(t("previousMonth"))}">${pt}</button>
            <span class="month" aria-live="polite"></span>
            <button type="button" data-step="1" aria-label="${i(t("nextMonth"))}" title="${i(t("nextMonth"))}">${ht}</button>
          </div>`:""}`);let $=l.querySelector(".month");$&&$.textContent!==h&&($.textContent=h);let[D,j]=l.querySelectorAll("button[data-step]");if(D&&(D.disabled=u),j&&(j.disabled=f),g.className=`body${this._busy&&this._billing?" loading":""}`,g.innerHTML=o,k.hidden=!d,k.innerHTML=d?`<span>${i(t("delayed"))}</span>${s?`<a class="link" href="${G}">${i(t("details"))}</a>`:""}`:"",this._bindPlot(),this._restoreFocus){let w=[...this.shadowRoot.querySelectorAll("button[data-step]")];(w.find(y=>y.dataset.step===this._restoreFocus&&!y.disabled)||w.find(y=>!y.disabled))?.focus({preventScroll:!0}),this._busy||(this._restoreFocus=null)}}};customElements.get(R)||customElements.define(R,V);var Z=q(typeof navigator<"u"?navigator.language:"en");window.customCards=window.customCards||[];window.customCards.some(a=>a.type===R)||window.customCards.push({type:R,name:Z("name"),description:Z("description"),preview:!0,documentationURL:"https://github.com/astritzeqiri/moj-elektro-plus-ha/blob/main/docs/dashboard.md"});export{q as cardStrings,U as dailyBars,st as dayText,dt as renderCardBody};
