/* Moj Elektro Plus panel. Source: frontend/src (MIT). Built with esbuild. */
var et="Europe/Ljubljana";function i(r){return String(r??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function b(r,t=2,e=0){let a=new Intl.NumberFormat(r==="sl"?"sl-SI":"en-GB",{minimumFractionDigits:e,maximumFractionDigits:t});return n=>n==null||Number.isNaN(n)?"\u2014":a.format(n)}function H(r){return r==="sl"?"sl-SI":"en-GB"}function D(r,t){return t?new Intl.DateTimeFormat(H(r),{timeZone:et,year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(t)):""}function q(r,t){return new Intl.DateTimeFormat(H(r),{timeZone:et,hour:"2-digit",minute:"2-digit"}).format(new Date(t))}function _(r,t,e={day:"numeric",month:"short"}){let[a,n,o]=t.split("-").map(Number);return new Intl.DateTimeFormat(H(r),{timeZone:"UTC",...e}).format(new Date(Date.UTC(a,n-1,o)))}function R(r,t){return _(r,t,{month:"short",year:"numeric"})}function O(r,t,e){let a=o=>{let[s,d,c]=o.split("-").map(Number);return new Date(Date.UTC(s,d-1,c))},n=new Intl.DateTimeFormat(H(r),{timeZone:"UTC",day:"numeric",month:"short",year:"numeric"});return typeof n.formatRange=="function"?n.formatRange(a(t),a(e)):`${n.format(a(t))} \u2013 ${n.format(a(e))}`}var jt=["supplier_energy","network_energy","network_power","excess_power","contributions","excise","supplier_fee"];function it(r,t,e){if(!e)return r;if(t==="day"){let a=new Map((e.days||[]).map(n=>[n.date,n.variable_incl_vat]));return r.map(n=>({...n,import:a.get(n.start)??null,export:void 0}))}if(t==="month"){let a=new Map((e.months||[]).map(n=>[n.month,n.total]));return r.map(n=>({...n,import:a.get(n.start.slice(0,7))??null,export:void 0}))}return r}function U(r){let t=b(r,2,2);return e=>e==null?"\u2014":`${t(e)} \u20AC`}function K(r){let t=b(r,5,4);return e=>e==null?"\u2014":`${t(e)} \u20AC/kWh`}function Tt(r,t,e){return(t||[]).map(a=>a==="dynamic_prices"&&e?.spot_error==="not_in_plan"?r("billing.problems.spot_not_in_plan"):r(`billing.problems.${a}`)).join(" ")}function Dt(r,t){let e=t.snapshot||{},a=t.period,n=a?a.missing:e.problems;return n?.length?`<div class="banner warn" role="status">${i(r("billing.missingTariffs"))} ${i(Tt(r,n,t.tariff))}</div>`:e.status==="stale_prices"?`<div class="banner warn" role="status">${i(r("billing.stale"))}</div>`:e.status==="error"?`<div class="banner warn" role="alert">${i(r("billing.error"))}</div>`:e.status==="no_data"?`<div class="state">${i(r("billing.noData"))}</div>`:""}var W=(r,t)=>_(r,t,{month:"long",year:"numeric"});function G(r,t){return`${t>0?"+":""}${b(r,1)(t)} %`}function zt(r,t){let e=r?.categories||{};return t==="contributions"?e.contributions==null||e.excise==null?null:e.contributions+e.excise:e[t]}function Mt(r,t){let{t:e,lang:a}=r,n=U(a),o=t[0].bill,s=jt.filter(p=>p!=="excise").map(p=>{let m=p==="excess_power"?`<span class="sub">${i(e(o?.excess_status==="not_charged"?"billing.excessNotCharged":"billing.excessUnavailable"))}</span>`:"",g=t.map(y=>`<td>${i(n(zt(y.bill,p)))}</td>`).join("");return`<tr${p==="excess_power"?' class="info"':""}><th scope="row">${i(e(`billing.cat.${p}`))}${m}</th>${g}</tr>`}).join(""),d=t.map(p=>p.bill?.vat_rate).find(p=>p!=null),c=(p,m,g)=>`<tr class="${p}"><th scope="row">${i(m)}</th>${t.map(y=>`<td>${i(n(y.bill?.[g]))}</td>`).join("")}</tr>`,l=t.length>1?`<thead><tr><th scope="col"><span class="visually-hidden">${i(e("billing.item"))}</span></th>${t.map(p=>`<th scope="col">${i(p.label)}</th>`).join("")}</tr></thead>`:"";return`<table class="statement">
    <caption class="visually-hidden">${i(e("billing.statement"))}</caption>
    ${l}
    <tbody>${s}
      ${c("sum",e("billing.subtotal"),"subtotal")}
      ${c("",d!=null?e("billing.vat",{pct:b(a,0)(d*100)}):e("billing.vatPlain"),"vat")}
      ${c("sum total-row",e("billing.total"),"total")}
    </tbody></table>`}function nt(r){let t=String(r??"").replace(/[\s\u00a0€]/g,"");if(!t)return null;let e=Math.max(t.lastIndexOf(","),t.lastIndexOf("."));if(e>=0&&t.length-e-1<=2?t=`${t.slice(0,e).replace(/[.,]/g,"")}.${t.slice(e+1)}`:t=t.replace(/[.,]/g,""),!/^\d+(\.\d{1,2})?$/.test(t))return Number.NaN;let a=Number(t);return a<1e5?a:Number.NaN}function ot(r,t){let e=b(r,2,2);return`${t>0?"+":t<0?"\u2212":"\xB1"}${e(Math.abs(t))} \u20AC`}function rt(r,t){if(r==null||t==null)return null;let e=Math.round((r-t)*100)/100;return e>0?"more":e<0?"less":"match"}function Et(r,t){return r?`<span class="diff ${t}">${i(r)}</span>`:""}function st(r,t,e,a){if(e==null||a==null)return"";let n=Math.round((e-a)*100)/100;if(n===0)return r("billing.actualMatches");let o=a?` (${G(t,n/a*100)})`:"";return r("billing.actualDiff",{diff:`${ot(t,n)}${o}`})}function Ct(r,t){let{t:e,lang:a,billing:n,admin:o,actualEdit:s}=r,d=t.first.slice(0,7),c=n.actual_bills?.[d]??null;if(o&&s?.month===d){let l=s.error?' aria-invalid="true"':"";return`<div class="lead actual"><dt><label for="actual-total">${i(e("billing.actualLabel"))}</label></dt>
      <dd class="actual-form">
        <div class="actual-row">
          <span class="amount-field"><input id="actual-total" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"
            value="${i(s.value??"")}" aria-describedby="actual-help"${l}><span aria-hidden="true">\u20AC</span></span>
          <button data-action="actual-save" ${s.saving?"disabled":""}>${i(e("billing.actualSave"))}</button>
          <button class="text-btn" data-action="actual-cancel">${i(e("billing.actualCancel"))}</button>
          ${c!=null?`<button class="text-btn danger" data-action="actual-remove">${i(e("billing.actualRemove"))}</button>`:""}
        </div>
        <span class="sub${s.error?" error":""}" id="actual-help"${s.error?' role="alert"':""}>${i(s.error||e("billing.actualHelp"))}</span>
      </dd></div>`}return c==null?o?`<div class="lead actual"><dt>${i(e("billing.actualBill"))}</dt><dd class="actual-add">
          <button class="text-btn" data-action="actual-edit">${i(e("billing.actualAdd"))}</button>
          <span class="sub">${i(e("billing.actualWhy"))}</span></dd></div>`:"":`<div class="lead actual"><dt>${i(e("billing.actualBill"))}</dt>
    <dd><span class="amount">${i(U(a)(c))}</span><span class="sub">${Et(st(e,a,c,t.total),rt(c,t.total))}${o?` <button class="link" data-action="actual-edit">${i(e("billing.actualEdit"))}</button>`:""}</span></dd></div>`}function St(r){let t=(r.days||[]).filter(e=>e.complete);return!t.length||t.some(e=>e.variable_incl_vat==null)?null:t.reduce((e,a)=>e+a.variable_incl_vat,0)/t.length}function at(r){let{t,lang:e,billing:a}=r,n=Dt(t,a),o=a.period;if(!o)return n||`<p class="quiet">${i(t("billing.noDays"))}</p>`;let s=a.snapshot||{},d=U(e),c=b(e,1,1),l=o.kind,p=l==="month_to_date"?s.forecast:null,m;l==="month"?m=t("billing.billFor",{month:W(e,o.first)}):l==="month_to_date"?m=t("billing.soFar",{month:W(e,o.first)}):o.first===o.last?m=t("billing.costFor",{range:_(e,o.first,{weekday:"long",day:"numeric",month:"long"})}):m=t("billing.costFor",{range:O(e,o.first,o.last)});let g=[];if(o.data_last&&o.data_last<o.last&&g.push(t("billing.through",{date:_(e,o.data_last,{day:"numeric",month:"long"})})),l==="month"){let f=(a.months||[]).find(S=>S.month===Pt(o.first));f?.total&&o.total!=null&&g.push(t("billing.vsPrevious",{pct:G(e,(o.total/f.total-1)*100)}))}let y=[`<div class="lead"><dt>${i(t(l==="month"?a.actual_bills?.[o.first.slice(0,7)]!=null?"billing.calculated":"billing.total":l==="month_to_date"?"billing.monthToDate":"billing.periodCost"))}</dt>
      <dd>${i(d(o.total))}<span class="sub">${i(t("billing.inclVat"))}${g.length?` \xB7 ${i(g.join(" \xB7 "))}`:""}</span></dd></div>`];l==="month"&&y.push(Ct(r,o)),p&&y.push(`<div class="lead"><dt>${i(t("billing.projectedBill",{month:W(e,o.first)}))}</dt>
      <dd>${i(d(p.bill?.total))}<span class="sub"><span class="pill partial">${i(t("billing.estimate"))}</span> ${i(t(`billing.methods.${p.method_used||"current_month"}`))}${s.change_vs_previous!=null?` \xB7 ${i(t("billing.vsPrevious",{pct:G(e,s.change_vs_previous)}))}`:""}</span></dd></div>`);let C=[[t("billing.consumption"),`${c(o.kwh)} <small>${i(t("kwh"))}</small>`,p?t("billing.projectedKwh",{kwh:c(p.projected_kwh)}):""],[t("billing.effectivePrice"),i(K(e)(o.effective_price)),t("billing.allCharges")],[t("billing.averageDaily"),i(d(St(a))),t("billing.variableOnly")],[t("coverage"),`${b(e,1)(o.coverage)} %`,t("billing.completeDays",{n:o.complete_days,total:o.days})]].map(([f,S,k])=>`<div><dt>${i(f)}</dt><dd>${S}${k?`<span class="sub">${i(k)}</span>`:""}</dd></div>`).join(""),E=p?[{label:t("billing.toDate"),bill:o},{label:t("billing.projected"),bill:p.bill}]:[{label:t("billing.total"),bill:o}],$=[];o.fixed_prorated&&$.push(t(l==="month_to_date"?"billing.prorated":"billing.proratedPeriod"));let x=((o.months?.length===1?o.months[0]:null)?.lines||[]).filter(f=>f.category==="network_power");return x.length&&$.push(`${t("billing.powerDetail")} ${x.map(f=>`${t("billing.block")} ${f.key}: ${b(e,2)(f.quantity)} ${f.unit}`).join(" \xB7 ")}`),(o.months?.length||0)>1&&$.push(t("billing.spansMonths",{n:o.months.length})),`
    ${n}
    <div class="bill">
      <h3 class="bill-title">${i(m)}</h3>
      <dl class="bill-lead">${y.join("")}</dl>
      <div class="bill-body">
        <div class="table-wrap">${Mt(r,E)}</div>
        <dl class="bill-facts">${C}</dl>
      </div>
      ${$.map(f=>`<p class="quiet small">${i(f)}</p>`).join("")}
    </div>`}function Pt(r){let[t,e]=r.split("-").map(Number),a=new Date(Date.UTC(t,e-2,1));return`${a.getUTCFullYear()}-${String(a.getUTCMonth()+1).padStart(2,"0")}`}function Rt(r){let{t,lang:e,billing:a}=r,n=a.days||[];if(!n.length)return`<p class="quiet">${i(t("billing.noDays"))}</p>`;let o=b(e,2,2),s=b(e,2,2),d=n.map(c=>{let l=c.contributions==null||c.excise==null?null:c.contributions+c.excise,p=c.missing?.length?t("billing.missingPrices"):c.complete?"":t("billing.partialDay",{pct:b(e,0)(c.coverage)});return`<tr><th scope="row">${i(_(e,c.date,{weekday:"short",day:"numeric",month:"short"}))}</th>
        <td>${s(c.kwh)}</td><td class="detail">${o(c.supplier)}</td><td class="detail">${o(c.network_energy)}</td><td class="detail">${o(l)}</td>
        <td><strong>${o(c.variable_incl_vat)}</strong></td><td class="quiet">${i(p)}</td></tr>`}).join("");return`<div class="table-wrap"><table class="costs">
    <caption class="visually-hidden">${i(t("billing.dailyTitle"))}</caption>
    <thead><tr><th scope="col">${i(t("date"))}</th><th scope="col">${i(t("kwh"))}</th>
      <th scope="col" class="detail">${i(t("billing.cat.supplier_energy"))} (\u20AC)</th><th scope="col" class="detail">${i(t("billing.cat.network_energy"))} (\u20AC)</th>
      <th scope="col" class="detail">${i(t("billing.cat.contributions"))} (\u20AC)</th><th scope="col">${i(t("billing.totalInclVat"))} (\u20AC)</th>
      <th scope="col"><span class="visually-hidden">${i(t("billing.note"))}</span></th></tr></thead>
    <tbody>${d}</tbody></table></div>
    <p class="quiet small">${i(t("billing.dailyNote"))}</p>`}function Lt(r){let{t,lang:e,billing:a}=r,n=a.tariff||{},o=a.current_prices||{},s=K(e),d=(l,p)=>`<div><dt>${i(l)}</dt><dd>${p}</dd></div>`,c=[n.supplier,n.package].filter(Boolean).join(" \xB7 ")||"\u2014";return`<dl class="facts tariff">
    ${d(t("billing.supplier"),i(c))}
    ${d(t("billing.tariffType"),i(n.kind?t(`billing.kinds.${n.kind}`):"\u2014"))}
    ${d(t("billing.priceSource"),i(t(`billing.sources.${n.source||"manual"}`))+(n.overrides_active?` <span class="pill partial">${i(t("billing.overrides"))}</span>`:""))}
    ${d(t("billing.network"),i(t("billing.userGroup",{n:n.user_group??0}))+(n.network_reference?`<span class="sub">${i(n.network_reference)}</span>`:""))}
    ${d(t("billing.lastUpdated"),n.last_updated?i(D(e,n.last_updated)):i(t("billing.manualPrices")))}
    ${d(t("billing.currentBlock"),o.block?i(`${o.block} \xB7 ${t(`billing.seasons.${o.season}`)} \xB7 ${t(`billing.dayTypes.${o.day_type}`)}`):"\u2014")}
    ${d(t("billing.currentPrice"),`${i(s(o.total_variable_incl_vat))}<span class="sub">${i(t("billing.currentPriceHint"))}</span>`)}
  </dl>
  ${n.stale?`<div class="banner warn">${i(t("billing.stale"))}</div>`:""}`}function At(r){let{t,lang:e,billing:a}=r,n=a.period,o=[...a.months||[]].reverse();if(!o.length)return"";let s=U(e),d=b(e,1,1),c=o.map(l=>{let p=l.total!=null&&l.kwh?l.total/l.kwh:null,m=[l.fixed_prorated?t("billing.toDate"):"",l.coverage<100?`${b(e,1)(l.coverage)} %`:"",l.missing?.length?t("billing.missingPrices"):""].filter(Boolean).join(" \xB7 "),g=n?.kind!=="range"&&n?.first?.slice(0,7)===l.month,y=l.actual!=null?`${i(s(l.actual))}${l.total!=null&&!l.fixed_prorated?`<span class="sub diff ${rt(l.actual,l.total)}" title="${i(st(t,e,l.actual,l.total))}">${i(ot(e,Math.round((l.actual-l.total)*100)/100))}</span>`:""}`:"";return`<tr${g?' aria-current="true"':""}><th scope="row"><button class="link" data-action="billing-month" data-month="${i(l.month)}">${i(R(e,`${l.month}-01`))}</button></th><td>${d(l.kwh)}</td><td>${i(s(l.total))}</td><td class="actual">${y}</td><td>${i(K(e)(p))}</td><td class="quiet">${i(m)}</td></tr>`}).join("");return`<div class="table-wrap"><table class="history">
    <thead><tr><th scope="col">${i(t("month"))}</th><th scope="col">${i(t("kwh"))}</th><th scope="col">${i(t("billing.calculated"))}</th><th scope="col" class="actual-col">${i(t("billing.actualBill"))}</th><th scope="col">${i(t("billing.effectivePrice"))}</th><th scope="col"><span class="visually-hidden">${i(t("billing.note"))}</span></th></tr></thead>
    <tbody>${c}</tbody></table></div>
    <p class="quiet small">${i(t("billing.historyHint"))}</p>`}function lt(r){let{t,billing:e,error:a,tab:n}=r;if(a&&!e)return`<section class="card billing"><h2>${i(t("billing.title"))}</h2><div class="banner warn" role="alert">${i(a)}</div></section>`;if(!e)return`<section class="card billing"><h2>${i(t("billing.title"))}</h2><div class="state" role="status">${i(t("loading"))}</div></section>`;let o=["overview","daily","tariff","history"],s={overview:at,daily:Rt,tariff:Lt,history:At}[n]||at;return`<section class="card billing" aria-labelledby="billing-heading">
    <div class="chart-head">
      <h2 id="billing-heading">${i(t("billing.title"))}</h2>
      <div class="seg" role="tablist" aria-label="${i(t("billing.title"))}">
        ${o.map(d=>`<button class="chip" role="tab" id="billing-tab-${d}" data-action="billing-tab" data-tab="${d}" aria-selected="${n===d}" aria-controls="billing-panel">${i(t(`billing.tabs.${d}`))}</button>`).join("")}
      </div>
    </div>
    <div id="billing-panel" role="tabpanel" aria-labelledby="billing-tab-${i(n)}">${s(r)}</div>
    <p class="quiet small">${i(t("billing.disclaimer"))}</p>
  </section>`}var v={top:12,right:8,bottom:26,left:48};function dt(r){if(!(r>0))return 1;let t=10**Math.floor(Math.log10(r));for(let e of[1,2,2.5,5,10])if(e*t>=r)return e*t;return 10*t}function ct(r){let{points:t,resolution:e,mode:a,width:n,height:o,active:s,label:d,fmt:c}=r,l=e==="interval"&&a==="power"?4:1,p=t.some(u=>u.export>0),m=t.map(u=>u.import==null?null:u.import*l),g=t.map(u=>u.export==null?null:u.export*l),y=dt(Math.max(0,...m.filter(u=>u!=null))),C=p?dt(Math.max(0,...g.filter(u=>u!=null))):0,E=Math.max(10,n-v.left-v.right),$=Math.max(10,o-v.top-v.bottom),L=y+C||1,x=v.top+$*y/L,f=$/L,S=Math.max(t.length,1),k=E/S,N=Math.max(1,k*(S>200?1:.72)),j=[];for(let u of[0,.5,1]){let h=y*u,T=x-h*f;j.push(`<line x1="${v.left}" x2="${n-v.right}" y1="${T}" y2="${T}" class="grid"/>`,`<text x="${v.left-6}" y="${T+4}" class="axis" text-anchor="end">${i(c(h))}</text>`)}if(p){let u=x+C*f;j.push(`<line x1="${v.left}" x2="${n-v.right}" y1="${u}" y2="${u}" class="grid"/>`,`<text x="${v.left-6}" y="${u+4}" class="axis" text-anchor="end">\u2212${i(c(C))}</text>`)}t.forEach((u,h)=>{let T=v.left+h*k+(k-N)/2,B=[];h===s&&B.push("active");let $t=e==="interval"&&u.import_q&&u.import_q.length>0,kt=e!=="interval"&&u.present>0&&u.present<u.expected;if(m[h]==null)j.push(`<rect x="${T}" y="${x-3}" width="${N}" height="3" class="missing ${B.join(" ")}" data-i="${h}"/>`);else{let V=Math.max(m[h]*f,m[h]>0?1:0);j.push(`<rect x="${T}" y="${x-V}" width="${N}" height="${V}" class="bar import ${$t?"flagged":""} ${kt?"partial":""} ${B.join(" ")}" data-i="${h}"/>`)}if(p&&g[h]!=null){let V=Math.max(g[h]*f,g[h]>0?1:0);j.push(`<rect x="${T}" y="${x}" width="${N}" height="${V}" class="bar export ${B.join(" ")}" data-i="${h}"/>`)}j.push(`<rect x="${v.left+h*k}" y="${v.top}" width="${k}" height="${$}" class="hit" data-i="${h}"/>`)}),j.push(`<line x1="${v.left}" x2="${n-v.right}" y1="${x}" y2="${x}" class="zero"/>`);let wt=Math.max(1,Math.ceil(S/Math.max(2,Math.floor(E/70))));return t.forEach((u,h)=>{if(h%wt)return;let T=v.left+h*k+k/2;j.push(`<text x="${T}" y="${o-8}" class="axis" text-anchor="middle">${i(d(u))}</text>`)}),`<svg viewBox="0 0 ${n} ${o}" width="${n}" height="${o}" aria-hidden="true" focusable="false">${j.join("")}</svg>`}var pt=r=>String(r).padStart(2,"0");function X(r){return`${r.getUTCFullYear()}-${pt(r.getUTCMonth()+1)}-${pt(r.getUTCDate())}`}function A(r){let[t,e,a]=r.split("-").map(Number);return new Date(Date.UTC(t,e-1,a))}function w(r,t){let e=A(r);return e.setUTCDate(e.getUTCDate()+t),X(e)}function Z(r){return`${r.slice(0,7)}-01`}function P(r,t){let e=A(Z(r));return e.setUTCMonth(e.getUTCMonth()+t),X(e)}function Q(r){return/^\d{4}-\d{2}-\d{2}$/.test(r||"")?X(A(r))===r:!1}function F(r=new Date){let t=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Ljubljana",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(r),e=a=>t.find(n=>n.type===a).value;return`${e("year")}-${e("month")}-${e("day")}`}var ut=["latest","last7","last30","thisMonth","prevMonth","last12"];function ht(r,t,e){let a=t||w(e,-1),n=o=>a<o?o:Y(a,e);switch(r){case"latest":return{start:a,end:a};case"last7":return{start:w(a,-6),end:a};case"last30":return{start:w(a,-29),end:a};case"thisMonth":{let o=Z(e);return{start:o,end:n(o)}}case"prevMonth":return{start:P(e,-1),end:w(Z(e),-1)};case"last12":{let o=P(e,-11);return{start:o,end:n(o)}}default:throw new Error(`unknown preset ${r}`)}}function I(r,t){return Math.round((A(t)-A(r))/864e5)+1}function Y(r,t){return r<t?r:t}function mt(r,t,e,a,n){if(e.unit==="month"){let d=Z(r);if(a<0)return{start:P(d,-e.n),end:w(d,-1)};let c=P(d,e.n);return{start:c,end:Y(w(P(c,e.n),-1),n)}}let o=e.n||I(r,t);if(a<0)return{start:w(r,-o),end:w(r,-1)};let s=Y(w(t,o),n);return{start:w(s,-(o-1)),end:s}}var z={chevronLeft:"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",chevronRight:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",refresh:"M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",history:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",menu:"M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z"};function M(r){return`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${r}"/></svg>`}var J={title:"Moj Elektro",meter:"Meter",range:"Period",from:"From",to:"To",apply:"Apply",presets:{latest:"Latest day",last7:"Last 7 days",last30:"Last 30 days",thisMonth:"This month",prevMonth:"Previous month",last12:"Last 12 months",custom:"Custom"},imported:"Imported",exported:"Exported",exportNotProvided:"Not provided for this meter",exportUnknown:"Not yet known",dailyAverage:"Daily average",dailyAverageHint:"Complete days only",peak:"Peak 15-min average demand",coverage:"Coverage",partial:"Partial period",complete:"Complete",flagged:"{n} flagged readings",noFlagged:"No quality flags",delayedTitle:"Delayed data",delayedText:"Moj Elektro publishes readings with a delay, usually the next day and sometimes later. 15-minute values are not live.",latestMeasurement:"Latest measurement",lastRefresh:"Last refresh",never:"never",refresh:"Refresh",refreshRange:"Re-download this period",exportCsv:"Export CSV",showTable:"Show table",hideTable:"Hide table",energy:"Energy (kWh)",power:"Average power (kW)",chartIntervals:"15-minute values",chartDays:"Daily totals",chartMonths:"Monthly totals",missing:"Missing",flaggedLegend:"Flagged quality",loading:"Loading\u2026",noMeters:"No meters are set up. Add the Moj Elektro Plus integration under Settings \u2192 Devices & services.",noData:"No readings are stored for this period.",noDataBackfill:"History is still downloading. Data appears as months complete.",errorTitle:"Could not load data",rangeInvalidDate:"Enter both dates.",rangeEndBeforeStart:"The end date is before the start date.",rangeTooLong:"Choose at most {max} days.",rangeTooEarly:"Moj Elektro keeps data only from {date} onwards.",rangeUnavailable:"This period cannot be shown. Choose a shorter or later period.",retry:"Retry",offline:"Home Assistant is offline. Showing the last loaded data.",backfill:"History download",backfillRunning:"Downloading month {done} of {total}",backfillComplete:"History complete",backfillError:"History download stopped: {error}",backfillRetry:"Resume download",rangeRunning:"Re-downloading: {done} of {total}",timezoneNote:"Days and months follow Europe/Ljubljana time.",costNote:"Costs are off. Enable electricity billing in the integration's options to estimate your bill.",costNoteBilling:"Costs are estimates from delayed readings and the configured tariffs; your invoice is authoritative.",billing:{title:"Electricity costs",tabs:{overview:"Bill",daily:"Daily costs",tariff:"Tariffs",history:"History"},billFor:"Bill for {month}",soFar:"{month} so far",costFor:"Cost for {range}",periodCost:"Cost for this period",inclVat:"incl. VAT",allCharges:"all charges incl. VAT",statement:"Bill for the selected period",vatPlain:"VAT",proratedPeriod:"Monthly fixed charges are counted for the days of this period only.",spansMonths:"This period spans {n} months; each month is calculated with its own prices and fixed charges.",historyHint:"Select a month to see its bill.",calculated:"Calculated",actualBill:"Your bill",actualAdd:"Add the amount from your bill",actualWhy:"to compare it with the calculation",actualLabel:"Amount on your bill, incl. VAT",actualHelp:"The total to pay, as printed on the bill.",actualSave:"Save",actualCancel:"Cancel",actualRemove:"Remove",actualEdit:"Edit",actualInvalid:"Enter the amount in euros, for example 175.42.",actualDiff:"{diff} vs calculated",actualMatches:"Matches the calculation",projectedBill:"Projected bill for {month}",estimate:"Estimate",vsPrevious:"{pct} vs previous month",monthToDate:"Month to date",through:"data through {date}",consumption:"Consumption",projectedKwh:"projected {kwh} kWh",averageDaily:"Average daily cost",variableOnly:"energy-dependent charges only",effectivePrice:"Effective price",completeDays:"{n} of {total} days complete",missingTariffs:"Some prices are missing, so totals are not shown.",stale:"Automatic prices could not be refreshed for over a week; the last known prices are used.",error:"Costs could not be calculated. Consumption data is unaffected.",noData:"No readings to price yet.",noDays:"No readings in this period.",missingPrices:"missing prices",partialDay:"partial day ({pct} %)",dailyTitle:"Daily costs",dailyNote:"Daily costs include VAT and only energy-dependent charges; monthly fixed charges are on the Bill tab.",totalInclVat:"Total incl. VAT",note:"Note",item:"Item",projected:"Projected",subtotal:"Subtotal excl. VAT",vat:"VAT {pct} %",total:"Total",prorated:"Monthly fixed charges are prorated up to the latest day with data.",powerDetail:"Contracted power:",block:"Block",excessNotCharged:"shown for information only, not charged",excessUnavailable:"cannot be calculated; not included",supplier:"Supplier and package",tariffType:"Tariff type",priceSource:"Price source",overrides:"manual overrides",network:"Network tariff",userGroup:"User group {n}",lastUpdated:"Prices last updated",manualPrices:"entered manually",currentBlock:"Current time block",currentPrice:"Current variable price",currentPriceHint:"incl. VAT, without fixed charges",unit:"Unit",dayCost:"Cost",costLegend:"Energy-dependent cost incl. VAT (\u20AC)",monthCost:"Bill",notPriced:"not priced",toDate:"to date",disclaimer:"Calculated in Home Assistant from your tariff settings. Prices without a source are never guessed.",methods:{current_month:"Average of this month's complete days",rolling_7:"Average of the last 7 complete days",rolling_30:"Average of the last 30 complete days",weekday_profile:"Weekday profile of the last 8 weeks"},kinds:{et:"Single tariff (ET)",vtmt:"Two tariffs (VT/MT)",dynamic:"Dynamic"},sources:{manual:"Entered manually",selectra:"Selectra (automatic)"},seasons:{high:"high season",low:"low season"},dayTypes:{working:"working day",work_free:"work-free day"},cat:{supplier_energy:"Electricity (supplier)",network_energy:"Network energy",network_power:"Network power",excess_power:"Excess power",contributions:"Contributions and excise",excise:"Excise duty",supplier_fee:"Supplier fee"},problems:{supplier_tariff:"Add supplier prices.",dynamic_prices:"Market prices are missing.",spot_not_in_plan:"Market prices for dynamic packages need a paid Selectra plan; the free token does not include them.",network_tariff:"No network tariff for this date.",network_blocks:"No time blocks for this date.",contributions:"Add contributions and excise duty.",vat:"VAT is missing.",contracted_power:"Add your contracted power.",contribution_power:"Add the contribution billing power.",calculation:"The calculation failed."}},time:"Time",date:"Date",month:"Month",value:"Value",quality:"Quality",adminOnly:"Only administrators can refresh data.",started:"Download started",menu:"Menu",kwh:"kWh",kw:"kW",at:"at",previousPeriod:"Previous period",nextPeriod:"Next period",readings:"{present} of {expected} readings"},It={title:"Moj Elektro",meter:"Merilno mesto",range:"Obdobje",from:"Od",to:"Do",apply:"Uporabi",presets:{latest:"Zadnji dan",last7:"Zadnjih 7 dni",last30:"Zadnjih 30 dni",thisMonth:"Ta mesec",prevMonth:"Prej\u0161nji mesec",last12:"Zadnjih 12 mesecev",custom:"Po meri"},imported:"Prejeta energija",exported:"Oddana energija",exportNotProvided:"Za to merilno mesto ni na voljo",exportUnknown:"\u0160e ni znano",dailyAverage:"Dnevno povpre\u010Dje",dailyAverageHint:"Samo celotni dnevi",peak:"Najvi\u0161ja 15-min povpre\u010Dna mo\u010D",coverage:"Pokritost",partial:"Delno obdobje",complete:"Celotno",flagged:"{n} meritev z oznako kakovosti",noFlagged:"Brez oznak kakovosti",delayedTitle:"Podatki z zamikom",delayedText:"Moj Elektro objavlja meritve z zamikom, obi\u010Dajno naslednji dan, v\u010Dasih pozneje. 15-minutne vrednosti niso sprotne.",latestMeasurement:"Zadnja meritev",lastRefresh:"Zadnja osve\u017Eitev",never:"nikoli",refresh:"Osve\u017Ei",refreshRange:"Ponovno prenesi obdobje",exportCsv:"Izvozi CSV",showTable:"Prika\u017Ei tabelo",hideTable:"Skrij tabelo",energy:"Energija (kWh)",power:"Povpre\u010Dna mo\u010D (kW)",chartIntervals:"15-minutne vrednosti",chartDays:"Dnevne vsote",chartMonths:"Mese\u010Dne vsote",missing:"Manjka",flaggedLegend:"Oznaka kakovosti",loading:"Nalaganje\u2026",noMeters:"Ni nastavljenih merilnih mest. Dodajte integracijo Moj Elektro Plus pod Nastavitve \u2192 Naprave in storitve.",noData:"Za to obdobje ni shranjenih meritev.",noDataBackfill:"Zgodovina se \u0161e prena\u0161a. Podatki se prika\u017Eejo, ko so meseci preneseni.",errorTitle:"Podatkov ni bilo mogo\u010De nalo\u017Eiti",rangeInvalidDate:"Vnesite oba datuma.",rangeEndBeforeStart:"Kon\u010Dni datum je pred za\u010Detnim.",rangeTooLong:"Izberite najve\u010D {max} dni.",rangeTooEarly:"Moj Elektro hrani podatke \u0161ele od {date} naprej.",rangeUnavailable:"Tega obdobja ni mogo\u010De prikazati. Izberite kraj\u0161e ali poznej\u0161e obdobje.",retry:"Poskusi znova",offline:"Home Assistant ni povezan. Prikazani so nazadnje nalo\u017Eeni podatki.",backfill:"Prenos zgodovine",backfillRunning:"Prena\u0161am mesec {done} od {total}",backfillComplete:"Zgodovina je prenesena",backfillError:"Prenos zgodovine se je ustavil: {error}",backfillRetry:"Nadaljuj prenos",rangeRunning:"Ponovni prenos: {done} od {total}",timezoneNote:"Dnevi in meseci so po \u010Dasu Europe/Ljubljana.",costNote:"Stro\u0161ki so izklopljeni. Obra\u010Dun elektrike vklopite v mo\u017Enostih integracije, da dobite oceno ra\u010Duna.",costNoteBilling:"Stro\u0161ki so ocena iz zakasnjenih meritev in nastavljenih tarif; merodajen je va\u0161 ra\u010Dun.",billing:{title:"Stro\u0161ki elektrike",tabs:{overview:"Ra\u010Dun",daily:"Dnevni stro\u0161ki",tariff:"Tarife",history:"Zgodovina"},billFor:"Ra\u010Dun za {month}",soFar:"{month} do zdaj",costFor:"Stro\u0161ek za {range}",periodCost:"Stro\u0161ek v tem obdobju",inclVat:"z DDV",allCharges:"vse postavke z DDV",statement:"Ra\u010Dun za izbrano obdobje",vatPlain:"DDV",proratedPeriod:"Mese\u010Dne fiksne postavke so upo\u0161tevane samo za dni tega obdobja.",spansMonths:"Obdobje zajema {n} mesecev; vsak mesec je izra\u010Dunan s svojimi cenami in fiksnimi postavkami.",historyHint:"Izberite mesec za prikaz njegovega ra\u010Duna.",calculated:"Izra\u010Dunano",actualBill:"Va\u0161 ra\u010Dun",actualAdd:"Vnesite znesek s svojega ra\u010Duna",actualWhy:"za primerjavo z izra\u010Dunom",actualLabel:"Znesek na ra\u010Dunu z DDV",actualHelp:"Skupni znesek za pla\u010Dilo, kot je na ra\u010Dunu.",actualSave:"Shrani",actualCancel:"Prekli\u010Di",actualRemove:"Odstrani",actualEdit:"Uredi",actualInvalid:"Vnesite znesek v evrih, na primer 175,42.",actualDiff:"{diff} glede na izra\u010Dun",actualMatches:"Se ujema z izra\u010Dunom",projectedBill:"Napoved ra\u010Duna za {month}",estimate:"Ocena",vsPrevious:"{pct} glede na prej\u0161nji mesec",monthToDate:"Mesec do zdaj",through:"podatki do {date}",consumption:"Poraba",projectedKwh:"napoved {kwh} kWh",averageDaily:"Povpre\u010Dni dnevni stro\u0161ek",variableOnly:"samo od porabe odvisne postavke",effectivePrice:"Dejanska cena",completeDays:"popolnih dni: {n} od {total}",missingTariffs:"Nekatere cene manjkajo, zato skupni zneski niso prikazani.",stale:"Samodejnih cen ve\u010D kot teden ni bilo mogo\u010De osve\u017Eiti; uporabljajo se zadnje znane cene.",error:"Stro\u0161kov ni bilo mogo\u010De izra\u010Dunati. Podatki o porabi so nespremenjeni.",noData:"Ni \u0161e meritev za izra\u010Dun.",noDays:"V tem obdobju ni meritev.",missingPrices:"manjkajo cene",partialDay:"nepopoln dan ({pct} %)",dailyTitle:"Dnevni stro\u0161ki",dailyNote:"Dnevni stro\u0161ki vklju\u010Dujejo DDV in samo od porabe odvisne postavke; mese\u010Dne fiksne postavke so na zavihku Ra\u010Dun.",totalInclVat:"Skupaj z DDV",note:"Opomba",item:"Postavka",projected:"Napoved",subtotal:"Skupaj brez DDV",vat:"DDV {pct} %",total:"Skupaj",prorated:"Mese\u010Dne fiksne postavke so sorazmerno upo\u0161tevane do zadnjega dne s podatki.",powerDetail:"Dogovorjena mo\u010D:",block:"Blok",excessNotCharged:"samo informativno, ne zara\u010Duna se",excessUnavailable:"ni mogo\u010De izra\u010Dunati; ni vklju\u010Deno",supplier:"Dobavitelj in paket",tariffType:"Vrsta tarife",priceSource:"Vir cen",overrides:"ro\u010Dne spremembe",network:"Omre\u017Enina",userGroup:"Uporabni\u0161ka skupina {n}",lastUpdated:"Zadnja posodobitev cen",manualPrices:"vnesene ro\u010Dno",currentBlock:"Trenutni \u010Dasovni blok",currentPrice:"Trenutna spremenljiva cena",currentPriceHint:"z DDV, brez fiksnih postavk",unit:"Enota",dayCost:"Stro\u0161ek",costLegend:"Od porabe odvisni stro\u0161ek z DDV (\u20AC)",monthCost:"Ra\u010Dun",notPriced:"brez cene",toDate:"do zdaj",disclaimer:"Izra\u010Dunano v Home Assistantu iz va\u0161ih nastavitev tarif. Cene brez vira se nikoli ne ugibajo.",methods:{current_month:"Povpre\u010Dje popolnih dni tega meseca",rolling_7:"Povpre\u010Dje zadnjih 7 popolnih dni",rolling_30:"Povpre\u010Dje zadnjih 30 popolnih dni",weekday_profile:"Profil po dnevih v tednu (zadnjih 8 tednov)"},kinds:{et:"Enotna tarifa (ET)",vtmt:"Dve tarifi (VT/MT)",dynamic:"Dinami\u010Dna"},sources:{manual:"Vnesene ro\u010Dno",selectra:"Selectra (samodejno)"},seasons:{high:"vi\u0161ja sezona",low:"ni\u017Eja sezona"},dayTypes:{working:"delovni dan",work_free:"dela prost dan"},cat:{supplier_energy:"Elektri\u010Dna energija (dobavitelj)",network_energy:"Omre\u017Enina za energijo",network_power:"Omre\u017Enina za mo\u010D",excess_power:"Prese\u017Ena mo\u010D",contributions:"Prispevki in tro\u0161arina",excise:"Tro\u0161arina",supplier_fee:"Nadomestilo dobavitelja"},problems:{supplier_tariff:"Dodajte cene dobavitelja.",dynamic_prices:"Manjkajo borzne cene.",spot_not_in_plan:"Borzne cene za dinami\u010Dne pakete zahtevajo pla\u010Dljiv paket Selectra; brezpla\u010Dni \u017Eeton jih ne vklju\u010Duje.",network_tariff:"Za ta datum ni omre\u017Enine.",network_blocks:"Za ta datum ni \u010Dasovnih blokov.",contributions:"Dodajte prispevke in tro\u0161arino.",vat:"Manjka DDV.",contracted_power:"Dodajte dogovorjeno mo\u010D.",contribution_power:"Dodajte obra\u010Dunsko mo\u010D za prispevek.",calculation:"Izra\u010Dun ni uspel."}},time:"\u010Cas",date:"Datum",month:"Mesec",value:"Vrednost",quality:"Kakovost",adminOnly:"Podatke lahko osve\u017Eijo le skrbniki.",started:"Prenos se je za\u010Del",menu:"Meni",kwh:"kWh",kw:"kW",at:"ob",previousPeriod:"Prej\u0161nje obdobje",nextPeriod:"Naslednje obdobje",readings:"{present} od {expected} meritev"},Nt={en:J,sl:It};function gt(r){return(r?.locale?.language||r?.language||"en").toLowerCase().startsWith("sl")?"sl":"en"}function ft(r){let t=Nt[r]||J;return(e,a={})=>{let n=e.split(".").reduce((o,s)=>o?.[s],t)??e.split(".").reduce((o,s)=>o?.[s],J)??e;return String(n).replace(/\{(\w+)\}/g,(o,s)=>String(a[s]??""))}}var bt=`
:host {
  display: block;
  min-height: 100vh;
  background: var(--primary-background-color, #fafafa);
  color: var(--primary-text-color, #212121);
  font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, sans-serif));
  --me-import: var(--energy-grid-consumption-color, #488fc2);
  --me-export: var(--energy-grid-return-color, #8353d1);
  --me-flagged: var(--warning-color, #ffa600);
  --me-missing: var(--disabled-text-color, #bdbdbd);
  --me-ok: var(--success-color, #43a047);
  --me-radius: var(--ha-card-border-radius, 12px);
  --me-line: var(--divider-color, rgba(0, 0, 0, 0.12));
  --me-quiet: var(--secondary-text-color, #727272);
  --me-hover: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06);
  --me-press: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
}
* { box-sizing: border-box; }
::selection { background: var(--me-press); }
.visually-hidden {
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip: rect(0 0 0 0); white-space: nowrap;
}
.ic { width: 20px; height: 20px; fill: currentColor; flex: none; }

/* Header bar, matching Home Assistant's own panels. */
.toolbar {
  display: flex; align-items: center; gap: 4px;
  min-height: var(--header-height, 56px); padding: 0 12px 0 16px;
  background: var(--app-header-background-color, var(--primary-color));
  color: var(--app-header-text-color, var(--text-primary-color, #fff));
  border-bottom: var(--app-header-border-bottom, none);
  position: sticky; top: 0; z-index: 2;
  padding-top: env(safe-area-inset-top);
}
.toolbar h1 { font-size: 20px; font-weight: 400; margin: 0 0 0 4px; }

.page { max-width: 1120px; margin: 0 auto; padding: 16px 24px 32px; display: grid; gap: 16px; }
/* Grid items default to their content width; let wide rows scroll instead. */
.page > * { min-width: 0; }

/* Buttons */
button {
  font: inherit; font-size: 14px; font-weight: 500; cursor: pointer;
  border-radius: 18px; padding: 0 16px; min-height: 36px;
  border: 1px solid var(--primary-color); background: var(--primary-color);
  color: var(--text-primary-color, #fff);
}
button:disabled { opacity: 0.45; cursor: default; }
.chip {
  background: transparent; color: var(--primary-text-color);
  border-color: var(--me-line); font-weight: 400;
}
.chip:not(:disabled):hover { background: var(--me-hover); }
.chip[aria-pressed="true"], .chip[aria-selected="true"] {
  background: var(--me-press); color: var(--primary-color);
  border-color: transparent; font-weight: 500;
}
.icon-btn {
  display: inline-grid; place-items: center; width: 40px; min-height: 40px; padding: 0;
  border: 0; border-radius: 50%; background: transparent; color: inherit;
}
.icon-btn:not(:disabled):hover { background: var(--me-hover); }
.text-btn {
  display: inline-flex; align-items: center; gap: 6px; padding: 0 12px;
  border: 0; background: transparent; color: var(--primary-color);
}
.text-btn:not(:disabled):hover { background: var(--me-press); }
button:focus-visible, select:focus-visible, input:focus-visible,
#chart:focus-visible {
  outline: 2px solid var(--primary-color); outline-offset: 2px;
}

/* Range controls */
.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.presets { display: flex; flex-wrap: wrap; gap: 6px; }
.chip[aria-expanded="true"] { border-color: var(--primary-color); }
.meter-pick select { min-width: 200px; }
select, input {
  font: inherit; font-size: 14px; color: var(--primary-text-color); min-height: 36px;
  background: var(--card-background-color, #fff);
  border: 1px solid var(--me-line); border-radius: 8px; padding: 4px 10px;
}
.custom-fields { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; flex-basis: 100%; }
.custom-fields[hidden] { display: none; }
.field { display: grid; gap: 4px; font-size: 12px; color: var(--me-quiet); }

/* Period heading: what the numbers below describe. */
.period { display: grid; gap: 2px; padding-top: 8px; }
.period-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.period-title { display: flex; align-items: center; gap: 4px; min-width: 0; margin-left: -8px; }
.period h2 { font-size: 24px; font-weight: 400; line-height: 1.25; margin: 0 4px; text-wrap: balance; }
.period-actions { display: flex; flex-wrap: wrap; gap: 4px; }
.meter-name { margin: 0; color: var(--me-quiet); font-size: 14px; }

/* Summary: one surface, the total leads, the other figures follow. */
.summary {
  display: grid; grid-template-columns: minmax(220px, auto) 1fr; gap: 24px; align-items: start;
  background: var(--card-background-color, #fff); border: 1px solid var(--me-line);
  border-radius: var(--me-radius); padding: 20px 24px;
}
.total { display: grid; gap: 6px; }
.total-label, .figures dt { font-size: 13px; color: var(--me-quiet); }
.total-value { font-size: 40px; line-height: 1.1; font-weight: 400; font-variant-numeric: tabular-nums; }
.total-value small, .figures small { font-size: 0.5em; color: var(--me-quiet); font-weight: 400; }
.total-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 13px; }
.pill { display: inline-block; padding: 2px 10px; border-radius: 10px; font-size: 12px; font-weight: 500; }
.pill.ok { color: var(--me-ok); background: rgba(var(--rgb-success-color, 67, 160, 71), 0.14); }
.pill.partial { color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.22); }
.quiet { color: var(--me-quiet); }
.figures {
  margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px 24px; padding-left: 24px; border-left: 1px solid var(--me-line); align-self: stretch;
}
.figures div { display: grid; gap: 4px; align-content: start; }
.figures dd { margin: 0; font-size: 20px; font-variant-numeric: tabular-nums; }
.figures dd .quiet { font-size: 14px; }
.sub { display: block; font-size: 12px; color: var(--me-quiet); margin-top: 2px; }

/* Chart */
.card {
  background: var(--card-background-color, #fff);
  border-radius: var(--me-radius); border: 1px solid var(--me-line);
  box-shadow: var(--ha-card-box-shadow, none); padding: 16px 20px;
}
h2 { font-size: 16px; font-weight: 500; margin: 0; }
.chart-head { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.chart-tools, .seg { display: flex; flex-wrap: wrap; gap: 6px; }
.chart-wrap { width: 100%; overflow: hidden; }
#chart { width: 100%; border-radius: 8px; }
svg:not(.ic) { display: block; max-width: 100%; height: auto; }
svg .grid { stroke: var(--me-line); stroke-width: 1; }
svg .zero { stroke: var(--me-quiet); stroke-width: 1; }
svg .axis { fill: var(--me-quiet); font-size: 11px; font-variant-numeric: tabular-nums; }
svg .bar.import { fill: var(--me-import); }
svg .bar.export { fill: var(--me-export); }
svg .bar.flagged { fill: var(--me-flagged); }
svg .bar.partial { opacity: 0.6; }
svg .missing { fill: var(--me-missing); }
svg .active { stroke: var(--primary-text-color); stroke-width: 1.5; }
svg .hit { fill: transparent; }
.tooltip { min-height: 22px; font-size: 13px; margin-top: 6px; font-variant-numeric: tabular-nums; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12px; color: var(--me-quiet); margin-top: 8px; }
.sw { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 6px; vertical-align: middle; }
.sw.import { background: var(--me-import); } .sw.export { background: var(--me-export); }
.sw.flagged { background: var(--me-flagged); } .sw.missing { background: var(--me-missing); }
.table-wrap { max-height: 420px; overflow: auto; margin-top: 12px; }
table { border-collapse: collapse; width: 100%; font-size: 13px; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--me-line); }
thead th { position: sticky; top: 0; background: var(--card-background-color, #fff); }

/* Billing */
.billing { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; min-width: 0; }
.billing th[scope="row"] { white-space: nowrap; }
.billing .chart-head { margin-bottom: 0; }
/* The bill for the selected period: what it costs, then how it adds up. */
.bill { display: grid; gap: 16px; }
.bill-title { font-size: 20px; font-weight: 400; line-height: 1.25; margin: 4px 0 0; text-wrap: balance; }
.bill-lead { margin: 0; display: flex; flex-wrap: wrap; gap: 16px 56px; }
.bill-lead div { display: grid; gap: 4px; align-content: start; }
.bill-lead dt { font-size: 13px; color: var(--me-quiet); }
.bill-lead dd { margin: 0; font-size: 40px; line-height: 1.1; font-variant-numeric: tabular-nums; }
.bill-lead .sub { font-size: 13px; margin-top: 4px; }
.bill-lead .pill { vertical-align: 1px; margin-right: 4px; }
.bill-body {
  display: grid; grid-template-columns: minmax(0, 3fr) minmax(220px, 2fr); gap: 20px 48px; align-items: start;
  padding-top: 16px; border-top: 1px solid var(--me-line);
}
.bill .table-wrap { max-height: none; overflow-x: auto; }
.statement { font-size: 14px; }
.statement td { white-space: nowrap; }
.billing .statement th[scope="row"] { white-space: normal; }
.statement th, .statement td { padding: 7px 0; }
.statement td { padding-left: 16px; }
.statement thead th { font-size: 12px; font-weight: 400; color: var(--me-quiet); position: static; }
.statement tr.info th, .statement tr.info td { color: var(--me-quiet); }
.statement tr.sum th, .statement tr.sum td { border-top: 1px solid var(--primary-text-color); }
.statement tr.total-row th, .statement tr.total-row td { font-size: 16px; padding-top: 10px; }
.bill-facts { margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 24px; }
.bill-facts div { display: grid; gap: 4px; align-content: start; min-width: 0; }
.bill-facts dt { font-size: 13px; color: var(--me-quiet); }
.bill-facts dd { margin: 0; font-size: 20px; font-variant-numeric: tabular-nums; }
.bill-facts small { font-size: 0.6em; color: var(--me-quiet); }
.bill > .small + .small { margin-top: -10px; }
button.link {
  min-height: 0; padding: 0; border: 0; border-radius: 4px; background: none;
  color: var(--primary-color); font-weight: 400; font-size: inherit; text-align: left;
}
button.link:hover { text-decoration: underline; text-underline-offset: 3px; }
/* The real bill, next to the calculated one: its own colour, and the
   difference coloured by whether more or less was paid. */
:host { --me-actual: var(--mojelektro-actual-color, #26a69a); }
.bill-lead .actual { border-left: 3px solid var(--me-actual); padding-left: 14px; }
.bill-lead .actual dt { color: var(--me-actual); font-weight: 500; }
.bill-lead .actual .amount { color: var(--me-actual); }
.diff.more { color: var(--error-color, #db4437); }
.diff.less, .diff.match { color: var(--success-color, #43a047); }
.history th.actual-col, .history td.actual { color: var(--me-actual); }
.bill-lead .actual dd.actual-add, .bill-lead .actual dd.actual-form { font-size: 14px; line-height: 1.4; }
.bill-lead .actual-add .text-btn { margin-left: -12px; font-size: 15px; }
.bill-lead .actual button.link { font-size: 13px; margin-left: 4px; }
.bill-lead .actual-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.amount-field { position: relative; display: inline-flex; align-items: center; }
.amount-field input { width: 9em; padding-right: 28px; font-size: 16px; font-variant-numeric: tabular-nums; text-align: right; }
.amount-field span { position: absolute; right: 10px; color: var(--me-quiet); pointer-events: none; }
.amount-field input[aria-invalid="true"] { border-color: var(--error-color, #db4437); }
.sub.error { color: var(--error-color, #db4437); }
.text-btn.danger { color: var(--error-color, #db4437); }
.history td.actual { font-variant-numeric: tabular-nums; white-space: nowrap; }
.history td.actual .sub { display: block; font-size: 12px; }
.history tr[aria-current] th, .history tr[aria-current] td { background: var(--me-hover); }
.history tr[aria-current] button.link { font-weight: 500; }
.billing table th[scope="row"] { font-weight: 400; }
.billing td, .billing thead th:not(:first-child) { text-align: right; }
.billing td.quiet { text-align: left; }
.billing tr.sum th, .billing tr.sum td { font-weight: 500; }
.billing tr.total-row th, .billing tr.total-row td { border-bottom: 0; font-size: 15px; }
.billing .table-wrap { margin-top: 0; }
.facts.tariff { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px 24px; }
.small { font-size: 12px; margin: 0; }

/* Delayed-data notice and data status: always visible, never loud. */
.status {
  display: flex; flex-wrap: wrap; align-items: center; gap: 12px 32px;
  padding: 14px 0 0; border-top: 1px solid var(--me-line); font-size: 14px;
}
.delayed { display: flex; gap: 10px; align-items: flex-start; flex: 1 1 100%; color: var(--me-quiet); }
.delayed p { margin: 0; max-width: 72ch; }
.delayed strong { color: var(--primary-text-color); font-weight: 500; }
.delayed .ic { color: var(--info-color, #039be5); margin-top: 1px; }
.facts { margin: 0; display: flex; flex-wrap: wrap; gap: 8px 32px; }
.facts dt { font-size: 12px; color: var(--me-quiet); }
.facts dd { margin: 0; font-variant-numeric: tabular-nums; }
.progress { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.progress progress { width: 180px; height: 6px; accent-color: var(--primary-color); }
.progress.ok { color: var(--me-ok); }
.progress.warn, .warn { color: var(--error-color, #db4437); }
.actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-left: auto; }
.muted, .foot { color: var(--me-quiet); font-size: 13px; }
.foot { margin: 0; }

/* States */
.banner { padding: 10px 14px; border-radius: 8px; background: var(--card-background-color); border: 1px solid currentColor; }
.banner.info { color: var(--info-color, #039be5); }
.loading { opacity: 0.55; transition: opacity 0.2s ease-out; }
.state { padding: 32px 16px; text-align: center; color: var(--me-quiet); }
.error h2 { color: var(--error-color, #db4437); }

@media (max-width: 720px) {
  .page { padding: 12px 16px 24px; gap: 14px; }
  .summary { grid-template-columns: 1fr; gap: 16px; padding: 16px; }
  .figures { padding-left: 0; border-left: 0; padding-top: 16px; border-top: 1px solid var(--me-line); grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .total-value { font-size: 34px; }
  .bill-body { grid-template-columns: minmax(0, 1fr); }
  .bill-lead { gap: 16px 32px; }
  .bill-lead dd { font-size: 32px; }
  .bill-title { font-size: 18px; }
  .billing .seg { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 -14px; padding: 2px 14px; }
  .billing .seg .chip { flex: none; }
  .billing .costs .detail { display: none; }
  .period h2 { font-size: 20px; }
  .card { padding: 14px; }
  .meter-pick, .meter-pick select { width: 100%; }
  /* One swipeable row of presets instead of four rows of chips. */
  .controls { display: grid; grid-template-columns: minmax(0, 1fr); }
  .presets {
    flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; min-width: 0;
    margin: 0 -16px; padding: 2px 16px; scroll-padding-inline: 16px;
  }
  .presets::-webkit-scrollbar { display: none; }
  .presets .chip { flex: none; }
  .custom-fields .field { flex: 1 1 130px; }
  .actions { margin-left: 0; }
}
@media (prefers-reduced-motion: reduce) { .loading { transition: none; } }
`;var vt="mojelektro_plus",_t="mojelektro_plus.selected_meter",yt=3e3,Bt=40,Vt={latest:{unit:"day",n:1},last7:{unit:"day",n:7},last30:{unit:"day",n:30},thisMonth:{unit:"month",n:1},prevMonth:{unit:"month",n:1},last12:{unit:"month",n:12}},Ht=new Set(["unknown_command","not_found"]),xt=800;function qt(){try{return window.localStorage.getItem(_t)}catch{return null}}function Ot(r){try{window.localStorage.setItem(_t,r)}catch{}}var tt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._state={status:"loading",meters:[],entryId:null,preset:"latest",start:null,end:null,data:null,dataLoading:!1,error:null,mode:"energy",showTable:!1,active:null,notice:null,draft:null,billing:null,billingError:null,billingTab:"overview",actualEdit:null,measure:"kwh"},this._seq=0,this._startRetries=0,this._width=640,this._onClick=this._onClick.bind(this),this._onChange=this._onChange.bind(this),this._onKey=this._onKey.bind(this),this._onPointer=this._onPointer.bind(this),this._onInput=this._onInput.bind(this),this.shadowRoot.addEventListener("click",this._onClick),this.shadowRoot.addEventListener("input",this._onInput),this.shadowRoot.addEventListener("change",this._onChange),this.shadowRoot.addEventListener("keydown",this._onKey),this.shadowRoot.addEventListener("pointermove",this._onPointer)}set hass(t){let e=!this._hass,a=this._hass?.connected!==!1,n=this._lang;if(this._hass=t,this._lang=gt(t),this._t=ft(this._lang),e){this._init();return}(n!==this._lang||a!==(t.connected!==!1))&&(this._render(),!a&&t.connected!==!1&&this._reload()),this._menu&&(this._menu.hass=t)}get hass(){return this._hass}set narrow(t){let e=this._narrow!==t;this._narrow=t,e&&this._hass&&this._render()}set panel(t){this._panel=t}set route(t){this._route=t}connectedCallback(){!this._resize&&typeof ResizeObserver<"u"&&(this._resize=new ResizeObserver(t=>{let e=Math.floor(t[0].contentRect.width);e&&Math.abs(e-this._width)>4&&(this._width=e,this._renderChartOnly())})),this._hass&&!this._unsub&&this._initialised&&this._subscribe()}disconnectedCallback(){this._resize?.disconnect(),this._unsubscribe(),clearTimeout(this._debounce),clearTimeout(this._subRetry),clearTimeout(this._loadRetry)}_ws(t,e={}){return this._hass.callWS({type:`${vt}/${t}`,...e})}async _init(){this._initialised=!0,this._render(),this._subscribe(),await this._loadMeters(!0)}async _subscribe(){if(!(this._unsub||!this._hass?.connection))try{this._unsub=await this._hass.connection.subscribeMessage(t=>this._onServerUpdate(t),{type:`${vt}/subscribe`})}catch{this._unsub=null,clearTimeout(this._subRetry),this.isConnected&&(this._subRetry=setTimeout(()=>this._subscribe(),yt))}}_unsubscribe(){if(this._unsub){let t=this._unsub;this._unsub=null,Promise.resolve(t()).catch(()=>{})}}_onServerUpdate(t){if(!t||t.entry_id!==this._state.entryId){this._loadMeters(!1);return}clearTimeout(this._debounce),this._debounce=setTimeout(()=>this._reload(),800)}async _reload(){await this._loadMeters(!1),this._state.start&&await this._loadData()}async _loadMeters(t){try{let e=await this._ws("meters");this._startRetries=0;let a=e.meters||[],n=this._state;if(n.meters=a,!a.length){n.status="empty",this._render();return}if(!a.some(o=>o.entry_id===n.entryId)){let o=qt();n.entryId=a.some(s=>s.entry_id===o)?o:a[0].entry_id}if(n.status="ready",t){this._applyPreset("latest");return}this._render()}catch(e){if(Ht.has(e?.code)&&this._startRetries<Bt){this._startRetries+=1,clearTimeout(this._loadRetry),this._loadRetry=setTimeout(()=>this._loadMeters(t),yt);return}this._state.status="error",this._state.error=e?.message||String(e),this._render()}}get _meter(){return this._state.meters.find(t=>t.entry_id===this._state.entryId)||null}_applyPreset(t){let e=this._state,a=ht(t,this._meter?.latest_day,F());e.preset=t,e.start=a.start,e.end=a.end,e.unit=Vt[t],e.customOpen=!1,e.active=null,e.notice=null,e.draft=null,this._loadData()}_showMonth(t){let e=this._state,[a,n]=t.split("-").map(Number),o=new Date(Date.UTC(a,n,0)).getUTCDate(),{last:s}=this._stepBounds(),d=`${t}-${String(o).padStart(2,"0")}`;s&&d>s&&(d=s),e.preset="custom",e.start=`${t}-01`,e.end=d,e.unit={unit:"month",n:1},e.billingTab="overview",e.customOpen=!1,e.active=null,e.notice=null,e.draft=null,this._loadData()}_stepBounds(){let t=this._state;if(!t.start)return{prev:!1,next:!1};let e=this._meter,a=e?.latest_day||w(F(),-1),n=e?.earliest_allowed||"0000-01-01";return{prev:t.start>n,next:t.end<a,first:n,last:a}}_step(t){let e=this._state,a=this._stepBounds();if(t<0&&!a.prev||t>0&&!a.next)return;let n=e.unit||{unit:"day",n:I(e.start,e.end)},o=mt(e.start,e.end,n,t,a.last);e.start=o.start,e.end=o.end,e.unit=n,e.preset="custom",e.active=null,e.notice=null,e.draft=null,this._loadData()}_errorText(t){return t?.code==="invalid_format"?this._t("rangeUnavailable"):t?.message||String(t)}async _loadData(){let t=this._state;if(!t.entryId||!t.start)return;t.actualEdit&&t.actualEdit.month!==t.start.slice(0,7)&&(t.actualEdit=null);let e=++this._seq;t.dataLoading=!0,t.error=null,this._render();try{let a=await this._ws("data",{entry_id:t.entryId,start:t.start,end:t.end,resolution:"auto"});if(e!==this._seq)return;t.data=a,t.dataLoading=!1,this._loadBilling(e),t.active!=null&&t.active>=a.points.length&&(t.active=null)}catch(a){if(e!==this._seq)return;t.dataLoading=!1,t.error=this._errorText(a),t.data&&(t.data.start!==t.start||t.data.end!==t.end)&&(t.data=null,t.active=null)}this._render()}get _billingOn(){return!!this._meter?.billing_enabled}async _loadBilling(t){let e=this._state;if(!this._billingOn){e.billing=null,e.billingError=null,e.measure="kwh";return}try{let a=await this._ws("billing",{entry_id:e.entryId,start:e.start,end:e.end});if(t!==this._seq)return;e.billing=a.enabled?a:null,e.billingError=null}catch(a){if(t!==this._seq)return;e.billingError=this._errorText(a)}this._render()}_onClick(t){let e=t.target.closest("[data-action]");if(!e){let o=t.target.closest("[data-i]");o&&(this._state.active=Number(o.dataset.i),this._renderChartOnly());return}let a=e.dataset.action,n=this._state;if(a==="preset")this._applyPreset(e.dataset.preset);else if(a==="step")this._step(Number(e.dataset.dir));else if(a==="custom")n.customOpen=!n.customOpen,this._render(),n.customOpen&&this.shadowRoot.getElementById("start")?.focus();else if(a==="apply-range")this._applyCustom();else if(a==="retry")n.status==="error"?this._init():this._loadData();else if(a==="refresh")this._refresh(!1);else if(a==="refresh-range")this._refresh(!0);else if(a==="backfill")this._backfill();else if(a==="csv")this._csv();else if(a==="mode")n.mode=e.dataset.mode,this._render();else if(a==="measure")n.measure=e.dataset.measure,this._render();else if(a==="billing-tab")n.billingTab=e.dataset.tab,this._render(),this.shadowRoot.getElementById(`billing-tab-${n.billingTab}`)?.focus();else if(a==="billing-month")this._showMonth(e.dataset.month);else if(a==="actual-edit"){let o=n.billing?.period?.first?.slice(0,7),s=n.billing?.actual_bills?.[o];n.actualEdit={month:o,value:s!=null?b(this._lang,2,2)(s):""},this._render();let d=this.shadowRoot.getElementById("actual-total");d?.focus(),d?.select()}else a==="actual-cancel"?this._closeActual():a==="actual-save"?this._saveActual(!1):a==="actual-remove"?this._saveActual(!0):a==="table"?(n.showTable=!n.showTable,this._render()):a==="menu"&&this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}_onInput(t){let e=this._state.actualEdit;t.target.id==="actual-total"&&e&&(e.value=t.target.value)}_closeActual(){this._state.actualEdit=null,this._render(),this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus()}async _saveActual(t){let e=this._state,a=e.actualEdit;if(!a||a.saving)return;let n=t?null:nt(a.value);if(!t&&(n==null||Number.isNaN(n))){a.error=this._t("billing.actualInvalid"),this._render(),this.shadowRoot.getElementById("actual-total")?.focus();return}a.saving=!0,a.error=null,this._render();try{let o=await this._ws("actual_bill",{entry_id:e.entryId,month:a.month,total:n});if(e.billing){let s={...e.billing.actual_bills||{}};o.total==null?delete s[a.month]:s[a.month]=o.total,e.billing={...e.billing,actual_bills:s,months:(e.billing.months||[]).map(d=>d.month===a.month?{...d,actual:o.total}:d)}}e.actualEdit=null,this._render(),this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus()}catch(o){if(e.actualEdit!==a)return;a.saving=!1,a.error=this._errorText(o),this._render(),this.shadowRoot.getElementById("actual-total")?.focus()}}_onChange(t){t.target.id==="meter"&&(this._state.entryId=t.target.value,Ot(t.target.value),this._state.data=null,this._state.billing=null,this._applyPreset(this._state.preset==="custom"?"latest":this._state.preset))}_onKey(t){if(t.target.id==="chart"){let e=this._state,a=e.data?.points?.length||0;if(!a)return;let n=e.active??-1;if(t.key==="ArrowRight")n=Math.min(a-1,n+1);else if(t.key==="ArrowLeft")n=Math.max(0,n<0?a-1:n-1);else if(t.key==="Home")n=0;else if(t.key==="End")n=a-1;else return;t.preventDefault(),e.active=n,this._renderChartOnly()}else(t.target.id==="start"||t.target.id==="end")&&t.key==="Enter"?this._applyCustom():t.target.id==="actual-total"&&(t.key==="Enter"||t.key==="Escape")&&(t.preventDefault(),t.key==="Enter"?this._saveActual(!1):this._closeActual())}_onPointer(t){let e=t.target.closest?.("rect.hit");if(!e)return;let a=Number(e.dataset.i);a!==this._state.active&&(this._state.active=a,this._renderChartOnly())}_applyCustom(){let t=this.shadowRoot,e=t.getElementById("start")?.value,a=t.getElementById("end")?.value,n=this._state,o=this._rangeProblem(e,a);if(o){n.draft={start:e,end:a},n.customOpen=!0,n.notice={kind:"error",text:o,field:!0},this._render(),this.shadowRoot.getElementById(o===this._t("rangeEndBeforeStart")?"end":"start")?.focus();return}n.preset="custom",n.start=e,n.end=a,n.unit={unit:"day",n:I(e,a)},n.notice=null,n.draft=null,n.active=null,this._loadData()}_rangeProblem(t,e){let a=this._t;if(!Q(t)||!Q(e))return a("rangeInvalidDate");if(e<t)return a("rangeEndBeforeStart");if(I(t,e)>xt)return a("rangeTooLong",{max:xt});let n=this._meter?.earliest_allowed;return n&&e<n?a("rangeTooEarly",{date:_(this._lang,n,{dateStyle:"medium"})}):null}async _refresh(t){let e=this._state;try{let a={entry_id:e.entryId};t&&Object.assign(a,{start:e.start,end:e.end}),await this._ws("refresh",a),e.notice={kind:"info",text:this._t("started")}}catch(a){e.notice={kind:"error",text:this._errorText(a)}}this._render(),this._reload()}async _backfill(){try{await this._ws("backfill",{entry_id:this._state.entryId})}catch(t){this._state.notice={kind:"error",text:this._errorText(t)}}this._reload()}async _csv(){let t=this._state;try{let e=t.data?.resolution||"auto",a=await this._ws("csv",{entry_id:t.entryId,start:t.start,end:t.end,resolution:e}),n=new Blob([a.csv],{type:"text/csv;charset=utf-8"}),o=URL.createObjectURL(n),s=document.createElement("a");s.href=o,s.download=a.filename,this.shadowRoot.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(o),1e3)}catch(e){t.notice={kind:"error",text:this._errorText(e)},this._render()}}_fmt(t=2,e=0){return b(this._lang,t,e)}_pointLabel(t,e=!0){let a=this._state.data?.resolution;return a==="interval"?q(this._lang,t.end):a==="month"?R(this._lang,t.start):e?_(this._lang,t.start):_(this._lang,t.start,{dateStyle:"medium"})}_render(){let t=this._t,e=this._state,a=this._hass?.connected===!1,n=e.status==="loading"?`<div class="state" role="status">${i(t("loading"))}</div>`:e.status==="empty"?`<div class="state">${i(t("noMeters"))}</div>`:e.status==="error"?`<div class="card error" role="alert"><h2>${i(t("errorTitle"))}</h2><p>${i(e.error)}</p><button data-action="retry">${i(t("retry"))}</button></div>`:this._content(),o=this.shadowRoot.activeElement?.id==="actual-total"?this.shadowRoot.activeElement:null,s=o?[o.selectionStart,o.selectionEnd]:null;if(this.shadowRoot.innerHTML=`
      <style>${bt}</style>
      <div class="toolbar">
        ${this._narrow?'<span id="menu-slot"></span>':""}
        <h1>${i(t("title"))}</h1>
      </div>
      <main class="page" aria-busy="${e.dataLoading||e.status==="loading"}">
        ${a?`<div class="banner warn" role="status">${i(t("offline"))}</div>`:""}
        ${n}
      </main>`,this._mountMenu(),o){let c=this.shadowRoot.getElementById("actual-total");c?.focus(),c&&s[0]!=null&&c.setSelectionRange(s[0],s[1])}let d=this.shadowRoot.getElementById("chart-wrap");d&&this._resize&&(this._resize.disconnect(),this._resize.observe(d))}_mountMenu(){let t=this.shadowRoot.getElementById("menu-slot");if(t)if(customElements.get("ha-menu-button")){let e=document.createElement("ha-menu-button");e.hass=this._hass,e.narrow=this._narrow,t.appendChild(e),this._menu=e}else t.innerHTML=`<button class="icon-btn" data-action="menu" aria-label="${i(this._t("menu"))}">${M(z.menu)}</button>`}_content(){let t=this._t,e=this._state,a=this._meter,n=!!this._hass?.user?.is_admin,o=e.meters.length>1,s=e.preset==="custom",d=a?.latest_day||F(),c=e.notice?.field?'aria-invalid="true" aria-describedby="range-notice"':"";return`
      <section class="controls" aria-label="${i(t("range"))}">
        ${o?`<label class="meter-pick"><span class="visually-hidden">${i(t("meter"))}</span>
                <select id="meter">${e.meters.map(l=>`<option value="${i(l.entry_id)}" ${l.entry_id===e.entryId?"selected":""}>${i(l.title)}</option>`).join("")}</select></label>`:""}
        <div class="presets" role="group" aria-label="${i(t("range"))}">
          ${ut.map(l=>`<button class="chip" data-action="preset" data-preset="${l}" aria-pressed="${e.preset===l}">${i(t(`presets.${l}`))}</button>`).join("")}
          <button class="chip" data-action="custom" aria-expanded="${!!e.customOpen}" aria-controls="custom-fields" aria-pressed="${s}">${i(t("presets.custom"))}</button>
        </div>
        <div class="custom-fields" id="custom-fields" ${e.customOpen?"":"hidden"}>
          <label class="field">${i(t("from"))}<input id="start" type="date" value="${i(e.draft?.start??e.start)}" min="${i(a?.earliest_allowed||"")}" max="${i(d)}" ${c}></label>
          <label class="field">${i(t("to"))}<input id="end" type="date" value="${i(e.draft?.end??e.end)}" min="${i(a?.earliest_allowed||"")}" max="${i(d)}" ${c}></label>
          <button data-action="apply-range">${i(t("apply"))}</button>
        </div>
      </section>
      ${e.notice?`<div class="banner ${e.notice.kind==="error"?"warn":"info"}" id="range-notice" role="${e.notice.kind==="error"?"alert":"status"}">${i(e.notice.text)}</div>`:""}
      ${this._periodHeader(a,n,o)}
      ${this._dataSection(a,n)}
      ${this._billingOn?lt({t,lang:this._lang,billing:e.billing,error:e.billingError,tab:e.billingTab,admin:n,actualEdit:e.actualEdit}):""}
      ${this._statusLine(a,n)}
      <p class="foot">${i(t("timezoneNote"))} ${i(t(this._billingOn?"costNoteBilling":"costNote"))}</p>`}_periodLabel(){let t=this._state;return t.start?t.start===t.end?_(this._lang,t.start,{weekday:"short",day:"numeric",month:"long",year:"numeric"}):t.start.endsWith("-01")&&t.end===w(P(t.start,1),-1)?_(this._lang,t.start,{month:"long",year:"numeric"}):O(this._lang,t.start,t.end):""}_periodHeader(t,e,a){let n=this._t,o=this._state,s=this._stepBounds();return`
      <section class="period" aria-label="${i(n("range"))}">
        <div class="period-row">
          <div class="period-title">
            <button class="icon-btn" data-action="step" data-dir="-1" aria-label="${i(n("previousPeriod"))}" ${s.prev?"":"disabled"}>${M(z.chevronLeft)}</button>
            <h2 id="period-heading" aria-live="polite">${i(this._periodLabel())}</h2>
            <button class="icon-btn" data-action="step" data-dir="1" aria-label="${i(n("nextPeriod"))}" ${s.next?"":"disabled"}>${M(z.chevronRight)}</button>
          </div>
          <div class="period-actions">
            ${e?`<button class="text-btn" data-action="refresh">${M(z.refresh)}<span>${i(n("refresh"))}</span></button>`:""}
            <button class="text-btn" data-action="csv" ${o.data?"":"disabled"}>${M(z.download)}<span>${i(n("exportCsv"))}</span></button>
          </div>
        </div>
        ${t?`<p class="meter-name">${a?"":`${i(t.title)} \xB7 `}${i(n("latestMeasurement"))} ${t.latest_reading?i(D(this._lang,t.latest_reading)):"\u2014"} (${i(n("delayedTitle").toLowerCase())})</p>`:""}
      </section>`}_statusLine(t,e){let a=this._t;if(!t)return"";let n=t.backfill||{},o=t.job,s="";if(o){let d=o.kind==="range"?"rangeRunning":"backfillRunning";s=`<div class="progress"><span>${i(a(d,{done:o.done+1>o.total?o.total:o.done+1,total:o.total}))}</span>
        <progress max="${o.total}" value="${o.done}" aria-label="${i(a("backfill"))}"></progress></div>`}else n.state==="error"?s=`<div class="progress warn">${i(a("backfillError",{error:n.error||""}))}
        ${e?`<button class="text-btn" data-action="backfill">${i(a("backfillRetry"))}</button>`:""}</div>`:n.state==="complete"&&(s=`<div class="progress ok">${M(z.check)}<span>${i(a("backfillComplete"))}</span></div>`);return`
      <section class="status" aria-label="${i(a("delayedTitle"))}">
        <div class="delayed">${M(z.clock)}
          <p><strong>${i(a("delayedTitle"))}</strong> \u2014 ${i(a("delayedText"))}</p>
        </div>
        <dl class="facts">
          <div><dt>${i(a("latestMeasurement"))}</dt><dd>${t.latest_reading?i(D(this._lang,t.latest_reading)):"\u2014"}</dd></div>
          <div><dt>${i(a("lastRefresh"))}</dt><dd>${t.last_success?i(D(this._lang,t.last_success)):i(a("never"))}</dd></div>
        </dl>
        ${s}
        <div class="actions">
          ${e?`<button class="text-btn" data-action="refresh-range">${M(z.history)}<span>${i(a("refreshRange"))}</span></button>`:`<span class="muted">${i(a("adminOnly"))}</span>`}
        </div>
      </section>`}_dataSection(t,e){let a=this._t,n=this._state;if(n.error&&!n.data)return`<div class="card error" role="alert"><h2>${i(a("errorTitle"))}</h2><p>${i(n.error)}</p><button data-action="retry">${i(a("retry"))}</button></div>`;if(!n.data)return`<div class="state" role="status">${i(a("loading"))}</div>`;let o=n.data,s=o.summary,d=o.points.some(x=>x.import!=null),c=this._fmt(2,2),l=s.import,p=(s.days||1)>1,m=o.export_status!=="available"?`<span class="quiet">${i(a(o.export_status==="not_provided"?"exportNotProvided":"exportUnknown"))}</span>`:`${c(s.export?.total)} <small>${a("kwh")}</small>`,g=s.peak?`${this._fmt(2,2)(s.peak.power_kw)} <small>${a("kw")}</small><span class="sub">${i(a("at"))} ${i(p?D(this._lang,s.peak.interval_end):q(this._lang,s.peak.interval_end))}</span>`:"\u2014",y=l.complete?`<span class="pill ok">${i(a("complete"))}</span>`:`<span class="pill partial">${i(a("partial"))} \xB7 ${this._fmt(1)(l.coverage)} %</span>`,C=n.error?`<div class="banner warn" role="alert">${i(n.error)} <button data-action="retry">${i(a("retry"))}</button></div>`:"",E=a(o.resolution==="interval"?"chartIntervals":o.resolution==="day"?"chartDays":"chartMonths"),$=d?"":`<div class="state">${i(t?.backfill?.state==="running"||t?.job?a("noDataBackfill"):a("noData"))}</div>`,L=o.points.some(x=>x.export>0);return`
      ${C}
      <section class="summary ${n.dataLoading?"loading":""}" aria-live="polite" aria-labelledby="period-heading">
        <div class="total">
          <span class="total-label">${i(a("imported"))}</span>
          <span class="total-value">${c(l.total)} <small>${a("kwh")}</small></span>
          <span class="total-meta">${y}
            <span class="quiet">${i(a("readings",{present:l.present,expected:l.expected}))}${l.flagged?` \xB7 ${i(a("flagged",{n:l.flagged}))}`:""}</span></span>
        </div>
        <dl class="figures">
          <div><dt>${i(a("exported"))}</dt><dd>${m}</dd></div>
          ${p?`<div><dt>${i(a("dailyAverage"))}</dt><dd>${c(s.daily_average)} <small>${a("kwh")}</small><span class="sub">${i(a("dailyAverageHint"))}</span></dd></div>`:""}
          <div><dt>${i(a("peak"))}</dt><dd>${g}</dd></div>
        </dl>
      </section>
      <section class="card chart-card ${n.dataLoading?"loading":""}">
        <div class="chart-head">
          <h2>${i(E)}</h2>
          <div class="chart-tools">
            ${o.resolution==="interval"?`<div role="group" class="seg" aria-label="${i(E)}">
                    <button class="chip" data-action="mode" data-mode="energy" aria-pressed="${n.mode==="energy"}">${i(a("energy"))}</button>
                    <button class="chip" data-action="mode" data-mode="power" aria-pressed="${n.mode==="power"}">${i(a("power"))}</button>
                  </div>`:""}
            ${this._costChart?`<div role="group" class="seg" aria-label="${i(a("billing.unit"))}">
                    <button class="chip" data-action="measure" data-measure="kwh" aria-pressed="${n.measure!=="eur"}">${i(a("kwh"))}</button>
                    <button class="chip" data-action="measure" data-measure="eur" aria-pressed="${n.measure==="eur"}">\u20AC</button>
                  </div>`:""}
            <button class="chip" data-action="table" aria-expanded="${n.showTable}">${i(n.showTable?a("hideTable"):a("showTable"))}</button>
          </div>
        </div>
        ${$}
        <div id="chart-wrap" class="chart-wrap">
          <div id="chart" tabindex="0" role="group" aria-roledescription="chart" aria-label="${i(E)}">${d?this._chartSvg():""}</div>
          <div id="tooltip" class="tooltip" aria-live="polite">${d?this._tooltip():""}</div>
        </div>
        <div class="legend">
          <span><i class="sw import"></i>${i(this._showCost?a("billing.costLegend"):a("imported"))}</span>
          ${L?`<span><i class="sw export"></i>${i(a("exported"))}</span>`:""}
          <span><i class="sw flagged"></i>${i(a("flaggedLegend"))}</span>
          <span><i class="sw missing"></i>${i(a("missing"))}</span>
        </div>
        ${n.showTable?this._table():""}
      </section>`}get _costChart(){let t=this._state;return this._billingOn&&!!t.billing&&!!t.data&&(t.data.resolution==="day"||t.data.resolution==="month")}get _showCost(){return this._costChart&&this._state.measure==="eur"}_chartPoints(){let t=this._state.data;return this._showCost?it(t.points,t.resolution,this._state.billing):t.points}_chartSvg(){let t=this._state.data,e=Math.max(260,this._width),a=this._narrow?200:260,n=t.resolution==="interval"||this._showCost?2:0;return ct({points:this._chartPoints(),resolution:t.resolution,mode:this._state.mode,width:e,height:a,active:this._state.active,label:o=>this._pointLabel(o),fmt:this._fmt(n)})}_tooltip(){let t=this._t,e=this._state,a=e.data?.points?.[e.active];if(!a)return"";if(this._showCost){let l=this._chartPoints()[e.active]?.import,p=e.data.resolution==="month"?R(this._lang,a.start):_(this._lang,a.start,{dateStyle:"full"});return`<strong>${i(p)}</strong> \xB7 ${i(t(e.data.resolution==="month"?"billing.monthCost":"billing.dayCost"))}: ${l==null?i(t("billing.notPriced")):`${this._fmt(2,2)(l)} \u20AC`}`}let n=this._fmt(3),o=e.data.resolution==="interval"&&e.mode==="power",s=l=>l==null?i(t("missing")):`${n(o?l*4:l)} ${t(o?"kw":"kwh")}`,d=e.data.resolution==="interval"?`${D(this._lang,a.start)} \u2013 ${q(this._lang,a.end)}`:e.data.resolution==="month"?R(this._lang,a.start):_(this._lang,a.start,{dateStyle:"full"}),c=e.data.resolution==="interval"?(a.import_q||[]).map(l=>e.meters.find(p=>p.entry_id===e.entryId)?.qualities?.[l]||l).join(", "):a.expected?`${this._fmt(1)(a.coverage)} % ${t("coverage").toLowerCase()}${a.flagged?`, ${t("flagged",{n:a.flagged})}`:""}`:"";return`<strong>${i(d)}</strong> \xB7 ${i(t("imported"))}: ${s(a.import)}${a.export!==void 0?` \xB7 ${i(t("exported"))}: ${s(a.export)}`:""}${c?` \xB7 ${i(c)}`:""}`}_table(){let t=this._t,e=this._state.data,a=this._fmt(3),n=e.resolution==="interval"?t("time"):e.resolution==="day"?t("date"):t("month"),o=e.export_status==="available",s=e.points.map(d=>{let c=e.resolution==="interval"?D(this._lang,d.end):this._pointLabel(d,!1),l=e.resolution==="interval"?(d.import_q||[]).join(" "):`${this._fmt(1)(d.coverage)} %`;return`<tr><th scope="row">${i(c)}</th><td>${d.import==null?i(t("missing")):a(d.import)}</td>${o?`<td>${d.export==null?i(t("missing")):a(d.export)}</td>`:""}<td>${i(l)}</td></tr>`}).join("");return`<div class="table-wrap"><table><thead><tr><th scope="col">${i(n)}</th><th scope="col">${i(t("imported"))} (${t("kwh")})</th>${o?`<th scope="col">${i(t("exported"))} (${t("kwh")})</th>`:""}<th scope="col">${i(e.resolution==="interval"?t("quality"):t("coverage"))}</th></tr></thead><tbody>${s}</tbody></table></div>`}_renderChartOnly(){let t=this.shadowRoot.getElementById("chart"),e=this.shadowRoot.getElementById("tooltip");!t||!this._state.data||this._state.data.points.some(a=>a.import!=null)&&(t.innerHTML=this._chartSvg(),e&&(e.innerHTML=this._tooltip()))}};customElements.get("mojelektro-plus-panel")||customElements.define("mojelektro-plus-panel",tt);export{tt as MojElektroPanel,I as spanDays};
