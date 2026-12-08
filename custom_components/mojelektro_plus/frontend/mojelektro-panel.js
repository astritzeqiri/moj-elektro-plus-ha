/* Moj Elektro Plus panel. Source: frontend/src (MIT). Built with esbuild. */
var ot="Europe/Ljubljana";function i(o){return String(o??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function f(o,t=2,e=0){let a=new Intl.NumberFormat(o==="sl"?"sl-SI":"en-GB",{minimumFractionDigits:e,maximumFractionDigits:t});return n=>n==null||Number.isNaN(n)?"\u2014":a.format(n)}function F(o){return o==="sl"?"sl-SI":"en-GB"}function j(o,t){return t?new Intl.DateTimeFormat(F(o),{timeZone:ot,year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(t)):""}function C(o,t){return new Intl.DateTimeFormat(F(o),{timeZone:ot,hour:"2-digit",minute:"2-digit"}).format(new Date(t))}function v(o,t,e={day:"numeric",month:"short"}){let[a,n,r]=t.split("-").map(Number);return new Intl.DateTimeFormat(F(o),{timeZone:"UTC",...e}).format(new Date(Date.UTC(a,n-1,r)))}function A(o,t){return v(o,t,{month:"short",year:"numeric"})}function Z(o,t,e){let a=r=>{let[s,l,c]=r.split("-").map(Number);return new Date(Date.UTC(s,l-1,c))},n=new Intl.DateTimeFormat(F(o),{timeZone:"UTC",day:"numeric",month:"short",year:"numeric"});return typeof n.formatRange=="function"?n.formatRange(a(t),a(e)):`${n.format(a(t))} \u2013 ${n.format(a(e))}`}var zt=["supplier_energy","network_energy","network_power","excess_power","contributions","excise","supplier_fee"];function lt(o,t,e){if(!e)return o;if(t==="day"){let a=new Map((e.days||[]).map(n=>[n.date,n.variable_incl_vat]));return o.map(n=>({...n,import:a.get(n.start)??null,export:void 0}))}if(t==="month"){let a=new Map((e.months||[]).map(n=>[n.month,n.total]));return o.map(n=>({...n,import:a.get(n.start.slice(0,7))??null,export:void 0}))}return o}function W(o){let t=f(o,2,2);return e=>e==null?"\u2014":`${t(e)} \u20AC`}function J(o){let t=f(o,5,4);return e=>e==null?"\u2014":`${t(e)} \u20AC/kWh`}function Tt(o,t,e){return(t||[]).map(a=>a==="dynamic_prices"&&e?.spot_error==="not_in_plan"?o("billing.problems.spot_not_in_plan"):o(`billing.problems.${a}`)).join(" ")}function Mt(o,t){let e=t.snapshot||{},a=t.period,n=a?a.missing:e.problems;return n?.length?`<div class="banner warn" role="status">${i(o("billing.missingTariffs"))} ${i(Tt(o,n,t.tariff))}</div>`:e.status==="stale_prices"?`<div class="banner warn" role="status">${i(o("billing.stale"))}</div>`:e.status==="error"?`<div class="banner warn" role="alert">${i(o("billing.error"))}</div>`:e.status==="no_data"?`<div class="state">${i(o("billing.noData"))}</div>`:""}var X=(o,t)=>v(o,t,{month:"long",year:"numeric"});function Q(o,t){return`${t>0?"+":""}${f(o,1)(t)} %`}function Et(o,t){let e=o?.categories||{};return t==="contributions"?e.contributions==null||e.excise==null?null:e.contributions+e.excise:e[t]}function Ct(o,t){let{t:e,lang:a}=o,n=W(a),r=t[0].bill,s=zt.filter(p=>p!=="excise").map(p=>{let h=p==="excess_power"?`<span class="sub">${i(e(r?.excess_status==="not_charged"?"billing.excessNotCharged":"billing.excessUnavailable"))}</span>`:"",b=t.map(x=>`<td>${i(n(Et(x.bill,p)))}</td>`).join("");return`<tr${p==="excess_power"?' class="info"':""}><th scope="row">${i(e(`billing.cat.${p}`))}${h}</th>${b}</tr>`}).join(""),l=t.map(p=>p.bill?.vat_rate).find(p=>p!=null),c=(p,h,b)=>`<tr class="${p}"><th scope="row">${i(h)}</th>${t.map(x=>`<td>${i(n(x.bill?.[b]))}</td>`).join("")}</tr>`,d=t.length>1?`<thead><tr><th scope="col"><span class="visually-hidden">${i(e("billing.item"))}</span></th>${t.map(p=>`<th scope="col">${i(p.label)}</th>`).join("")}</tr></thead>`:"";return`<table class="statement">
    <caption class="visually-hidden">${i(e("billing.statement"))}</caption>
    ${d}
    <tbody>${s}
      ${c("sum",e("billing.subtotal"),"subtotal")}
      ${c("",l!=null?e("billing.vat",{pct:f(a,0)(l*100)}):e("billing.vatPlain"),"vat")}
      ${c("sum total-row",e("billing.total"),"total")}
    </tbody></table>`}function dt(o){let t=String(o??"").replace(/[\s\u00a0€]/g,"");if(!t)return null;let e=Math.max(t.lastIndexOf(","),t.lastIndexOf("."));if(e>=0&&t.length-e-1<=2?t=`${t.slice(0,e).replace(/[.,]/g,"")}.${t.slice(e+1)}`:t=t.replace(/[.,]/g,""),!/^\d+(\.\d{1,2})?$/.test(t))return Number.NaN;let a=Number(t);return a<1e5?a:Number.NaN}function ct(o,t){let e=f(o,2,2);return`${t>0?"+":t<0?"\u2212":"\xB1"}${e(Math.abs(t))} \u20AC`}function pt(o,t){if(o==null||t==null)return null;let e=Math.round((o-t)*100)/100;return e>0?"more":e<0?"less":"match"}function Lt(o,t){return o?`<span class="diff ${t}">${i(o)}</span>`:""}function ht(o,t,e,a){if(e==null||a==null)return"";let n=Math.round((e-a)*100)/100;if(n===0)return o("billing.actualMatches");let r=a?` (${Q(t,n/a*100)})`:"";return o("billing.actualDiff",{diff:`${ct(t,n)}${r}`})}function St(o,t){let{t:e,lang:a,billing:n,admin:r,actualEdit:s}=o,l=t.first.slice(0,7),c=n.actual_bills?.[l]??null;if(r&&s?.month===l){let d=s.error?' aria-invalid="true"':"";return`<div class="lead actual"><dt><label for="actual-total">${i(e("billing.actualLabel"))}</label></dt>
      <dd class="actual-form">
        <div class="actual-row">
          <span class="amount-field"><input id="actual-total" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"
            value="${i(s.value??"")}" aria-describedby="actual-help"${d}><span aria-hidden="true">\u20AC</span></span>
          <button data-action="actual-save" ${s.saving?"disabled":""}>${i(e("billing.actualSave"))}</button>
          <button class="text-btn" data-action="actual-cancel">${i(e("billing.actualCancel"))}</button>
          ${c!=null?`<button class="text-btn danger" data-action="actual-remove">${i(e("billing.actualRemove"))}</button>`:""}
        </div>
        <span class="sub${s.error?" error":""}" id="actual-help"${s.error?' role="alert"':""}>${i(s.error||e("billing.actualHelp"))}</span>
      </dd></div>`}return c==null?r?`<div class="lead actual"><dt>${i(e("billing.actualBill"))}</dt><dd class="actual-add">
          <button class="text-btn" data-action="actual-edit">${i(e("billing.actualAdd"))}</button>
          <span class="sub">${i(e("billing.actualWhy"))}</span></dd></div>`:"":`<div class="lead actual"><dt>${i(e("billing.actualBill"))}</dt>
    <dd><span class="amount">${i(W(a)(c))}</span><span class="sub">${Lt(ht(e,a,c,t.total),pt(c,t.total))}${r?` <button class="link" data-action="actual-edit">${i(e("billing.actualEdit"))}</button>`:""}</span></dd></div>`}function Pt(o){let t=(o.days||[]).filter(e=>e.complete);return!t.length||t.some(e=>e.variable_incl_vat==null)?null:t.reduce((e,a)=>e+a.variable_incl_vat,0)/t.length}function st(o){let{t,lang:e,billing:a}=o,n=Mt(t,a),r=a.period;if(!r)return n||`<p class="quiet">${i(t("billing.noDays"))}</p>`;let s=a.snapshot||{},l=W(e),c=f(e,1,1),d=r.kind,p=d==="month_to_date"?s.forecast:null,h;d==="month"?h=t("billing.billFor",{month:X(e,r.first)}):d==="month_to_date"?h=t("billing.soFar",{month:X(e,r.first)}):r.first===r.last?h=t("billing.costFor",{range:v(e,r.first,{weekday:"long",day:"numeric",month:"long"})}):h=t("billing.costFor",{range:Z(e,r.first,r.last)});let b=[];if(r.data_last&&r.data_last<r.last&&b.push(t("billing.through",{date:v(e,r.data_last,{day:"numeric",month:"long"})})),d==="month"){let m=(a.months||[]).find(S=>S.month===Rt(r.first));m?.total&&r.total!=null&&b.push(t("billing.vsPrevious",{pct:Q(e,(r.total/m.total-1)*100)}))}let x=[`<div class="lead"><dt>${i(t(d==="month"?a.actual_bills?.[r.first.slice(0,7)]!=null?"billing.calculated":"billing.total":d==="month_to_date"?"billing.monthToDate":"billing.periodCost"))}</dt>
      <dd>${i(l(r.total))}<span class="sub">${i(t("billing.inclVat"))}${b.length?` \xB7 ${i(b.join(" \xB7 "))}`:""}</span></dd></div>`];d==="month"&&x.push(St(o,r)),p&&x.push(`<div class="lead"><dt>${i(t("billing.projectedBill",{month:X(e,r.first)}))}</dt>
      <dd>${i(l(p.bill?.total))}<span class="sub"><span class="pill partial">${i(t("billing.estimate"))}</span> ${i(t(`billing.methods.${p.method_used||"current_month"}`))}${s.change_vs_previous!=null?` \xB7 ${i(t("billing.vsPrevious",{pct:Q(e,s.change_vs_previous)}))}`:""}</span></dd></div>`);let L=[[t("billing.consumption"),`${c(r.kwh)} <small>${i(t("kwh"))}</small>`,p?t("billing.projectedKwh",{kwh:c(p.projected_kwh)}):""],[t("billing.effectivePrice"),i(J(e)(r.effective_price)),t("billing.allCharges")],[t("billing.averageDaily"),i(l(Pt(a))),t("billing.variableOnly")],[t("coverage"),`${f(e,1)(r.coverage)} %`,t("billing.completeDays",{n:r.complete_days,total:r.days})]].map(([m,S,z])=>`<div><dt>${i(m)}</dt><dd>${S}${z?`<span class="sub">${i(z)}</span>`:""}</dd></div>`).join(""),E=p?[{label:t("billing.toDate"),bill:r},{label:t("billing.projected"),bill:p.bill}]:[{label:t("billing.total"),bill:r}],D=[];r.fixed_prorated&&D.push(t(d==="month_to_date"?"billing.prorated":"billing.proratedPeriod"));let w=((r.months?.length===1?r.months[0]:null)?.lines||[]).filter(m=>m.category==="network_power");return w.length&&D.push(`${t("billing.powerDetail")} ${w.map(m=>`${t("billing.block")} ${m.key}: ${f(e,2)(m.quantity)} ${m.unit}`).join(" \xB7 ")}`),(r.months?.length||0)>1&&D.push(t("billing.spansMonths",{n:r.months.length})),`
    ${n}
    <div class="bill">
      <h3 class="bill-title">${i(h)}</h3>
      <dl class="bill-lead">${x.join("")}</dl>
      <div class="bill-body">
        <div class="table-wrap">${Ct(o,E)}</div>
        <dl class="bill-facts">${L}</dl>
      </div>
      ${D.map(m=>`<p class="quiet small">${i(m)}</p>`).join("")}
    </div>`}function Rt(o){let[t,e]=o.split("-").map(Number),a=new Date(Date.UTC(t,e-2,1));return`${a.getUTCFullYear()}-${String(a.getUTCMonth()+1).padStart(2,"0")}`}function At(o){let{t,lang:e,billing:a}=o,n=a.days||[];if(!n.length)return`<p class="quiet">${i(t("billing.noDays"))}</p>`;let r=f(e,2,2),s=f(e,2,2),l=n.map(c=>{let d=c.contributions==null||c.excise==null?null:c.contributions+c.excise,p=c.missing?.length?t("billing.missingPrices"):c.complete?"":t("billing.partialDay",{pct:f(e,0)(c.coverage)});return`<tr><th scope="row">${i(v(e,c.date,{weekday:"short",day:"numeric",month:"short"}))}</th>
        <td>${s(c.kwh)}</td><td class="detail">${r(c.supplier)}</td><td class="detail">${r(c.network_energy)}</td><td class="detail">${r(d)}</td>
        <td><strong>${r(c.variable_incl_vat)}</strong></td><td class="quiet">${i(p)}</td></tr>`}).join("");return`<div class="table-wrap"><table class="costs">
    <caption class="visually-hidden">${i(t("billing.dailyTitle"))}</caption>
    <thead><tr><th scope="col">${i(t("date"))}</th><th scope="col">${i(t("kwh"))}</th>
      <th scope="col" class="detail">${i(t("billing.cat.supplier_energy"))} (\u20AC)</th><th scope="col" class="detail">${i(t("billing.cat.network_energy"))} (\u20AC)</th>
      <th scope="col" class="detail">${i(t("billing.cat.contributions"))} (\u20AC)</th><th scope="col">${i(t("billing.totalInclVat"))} (\u20AC)</th>
      <th scope="col"><span class="visually-hidden">${i(t("billing.note"))}</span></th></tr></thead>
    <tbody>${l}</tbody></table></div>
    <p class="quiet small">${i(t("billing.dailyNote"))}</p>`}function It(o){let{t,lang:e,billing:a}=o,n=a.tariff||{},r=a.current_prices||{},s=J(e),l=(d,p)=>`<div><dt>${i(d)}</dt><dd>${p}</dd></div>`,c=[n.supplier,n.package].filter(Boolean).join(" \xB7 ")||"\u2014";return`<dl class="facts tariff">
    ${l(t("billing.supplier"),i(c))}
    ${l(t("billing.tariffType"),i(n.kind?t(`billing.kinds.${n.kind}`):"\u2014"))}
    ${l(t("billing.priceSource"),i(t(`billing.sources.${n.source||"manual"}`))+(n.overrides_active?` <span class="pill partial">${i(t("billing.overrides"))}</span>`:""))}
    ${l(t("billing.network"),i(t("billing.userGroup",{n:n.user_group??0}))+(n.network_reference?`<span class="sub">${i(n.network_reference)}</span>`:""))}
    ${l(t("billing.lastUpdated"),n.last_updated?i(j(e,n.last_updated)):i(t("billing.manualPrices")))}
    ${l(t("billing.currentBlock"),r.block?i(`${r.block} \xB7 ${t(`billing.seasons.${r.season}`)} \xB7 ${t(`billing.dayTypes.${r.day_type}`)}`):"\u2014")}
    ${l(t("billing.currentPrice"),`${i(s(r.total_variable_incl_vat))}<span class="sub">${i(t("billing.currentPriceHint"))}</span>`)}
  </dl>
  ${n.stale?`<div class="banner warn">${i(t("billing.stale"))}</div>`:""}`}function Nt(o){let{t,lang:e,billing:a}=o,n=a.period,r=[...a.months||[]].reverse();if(!r.length)return"";let s=W(e),l=f(e,1,1),c=r.map(d=>{let p=d.total!=null&&d.kwh?d.total/d.kwh:null,h=[d.fixed_prorated?t("billing.toDate"):"",d.coverage<100?`${f(e,1)(d.coverage)} %`:"",d.missing?.length?t("billing.missingPrices"):""].filter(Boolean).join(" \xB7 "),b=n?.kind!=="range"&&n?.first?.slice(0,7)===d.month,x=d.actual!=null?`${i(s(d.actual))}${d.total!=null&&!d.fixed_prorated?`<span class="sub diff ${pt(d.actual,d.total)}" title="${i(ht(t,e,d.actual,d.total))}">${i(ct(e,Math.round((d.actual-d.total)*100)/100))}</span>`:""}`:"";return`<tr${b?' aria-current="true"':""}><th scope="row"><button class="link" data-action="billing-month" data-month="${i(d.month)}">${i(A(e,`${d.month}-01`))}</button></th><td>${l(d.kwh)}</td><td>${i(s(d.total))}</td><td class="actual">${x}</td><td>${i(J(e)(p))}</td><td class="quiet">${i(h)}</td></tr>`}).join("");return`<div class="table-wrap"><table class="history">
    <thead><tr><th scope="col">${i(t("month"))}</th><th scope="col">${i(t("kwh"))}</th><th scope="col">${i(t("billing.calculated"))}</th><th scope="col" class="actual-col">${i(t("billing.actualBill"))}</th><th scope="col">${i(t("billing.effectivePrice"))}</th><th scope="col"><span class="visually-hidden">${i(t("billing.note"))}</span></th></tr></thead>
    <tbody>${c}</tbody></table></div>
    <p class="quiet small">${i(t("billing.historyHint"))}</p>`}function ut(o){let{t,billing:e,error:a,tab:n}=o;if(a&&!e)return`<section class="card billing"><h2>${i(t("billing.title"))}</h2><div class="banner warn" role="alert">${i(a)}</div></section>`;if(!e)return`<section class="card billing"><h2>${i(t("billing.title"))}</h2><div class="state" role="status">${i(t("loading"))}</div></section>`;let r=["overview","daily","tariff","history"],s={overview:st,daily:At,tariff:It,history:Nt}[n]||st;return`<section class="card billing" aria-labelledby="billing-heading">
    <div class="chart-head">
      <h2 id="billing-heading">${i(t("billing.title"))}</h2>
      <div class="seg" role="tablist" aria-label="${i(t("billing.title"))}">
        ${r.map(l=>`<button class="chip" role="tab" id="billing-tab-${l}" data-action="billing-tab" data-tab="${l}" aria-selected="${n===l}" aria-controls="billing-panel">${i(t(`billing.tabs.${l}`))}</button>`).join("")}
      </div>
    </div>
    <div id="billing-panel" role="tabpanel" aria-labelledby="billing-tab-${i(n)}">${s(o)}</div>
    <p class="quiet small">${i(t("billing.disclaimer"))}</p>
  </section>`}var _={top:12,right:8,bottom:26,left:48};function mt(o){if(!(o>0))return 1;let t=10**Math.floor(Math.log10(o));for(let e of[1,2,2.5,5,10])if(e*t>=o)return e*t;return 10*t}function K(o){let{points:t,resolution:e,mode:a,width:n,height:r,active:s,label:l,fmt:c}=o,d=e==="interval"&&a==="power"?4:1,p=t.some(u=>u.export>0),h=t.map(u=>u.import==null?null:u.import*d),b=t.map(u=>u.export==null?null:u.export*d),x=mt(Math.max(0,...h.filter(u=>u!=null))),L=p?mt(Math.max(0,...b.filter(u=>u!=null))):0,E=Math.max(10,n-_.left-_.right),D=Math.max(10,r-_.top-_.bottom),N=x+L||1,w=_.top+D*x/N,m=D/N,S=Math.max(t.length,1),z=E/S,V=Math.max(1,z*(S>200?1:.72)),T=[];for(let u of[0,.5,1]){let g=x*u,M=w-g*m;T.push(`<line x1="${_.left}" x2="${n-_.right}" y1="${M}" y2="${M}" class="grid"/>`,`<text x="${_.left-6}" y="${M+4}" class="axis" text-anchor="end">${i(c(g))}</text>`)}if(p){let u=w+L*m;T.push(`<line x1="${_.left}" x2="${n-_.right}" y1="${u}" y2="${u}" class="grid"/>`,`<text x="${_.left-6}" y="${u+4}" class="axis" text-anchor="end">\u2212${i(c(L))}</text>`)}t.forEach((u,g)=>{let M=_.left+g*z+(z-V)/2,O=[];g===s&&O.push("active");let jt=e==="interval"&&u.import_q&&u.import_q.length>0,Dt=e!=="interval"&&u.present>0&&u.present<u.expected;if(h[g]==null)T.push(`<rect x="${M}" y="${w-3}" width="${V}" height="3" class="missing ${O.join(" ")}" data-i="${g}"/>`);else{let U=Math.max(h[g]*m,h[g]>0?1:0);T.push(`<rect x="${M}" y="${w-U}" width="${V}" height="${U}" class="bar import ${jt?"flagged":""} ${Dt?"partial":""} ${O.join(" ")}" data-i="${g}"/>`)}if(p&&b[g]!=null){let U=Math.max(b[g]*m,b[g]>0?1:0);T.push(`<rect x="${M}" y="${w}" width="${V}" height="${U}" class="bar export ${O.join(" ")}" data-i="${g}"/>`)}T.push(`<rect x="${_.left+g*z}" y="${_.top}" width="${z}" height="${D}" class="hit" data-i="${g}"/>`)}),T.push(`<line x1="${_.left}" x2="${n-_.right}" y1="${w}" y2="${w}" class="zero"/>`);let kt=Math.max(1,Math.ceil(S/Math.max(2,Math.floor(E/70))));return t.forEach((u,g)=>{if(g%kt)return;let M=_.left+g*z+z/2;T.push(`<text x="${M}" y="${r-8}" class="axis" text-anchor="middle">${i(l(u))}</text>`)}),`<svg viewBox="0 0 ${n} ${r}" width="${n}" height="${r}" aria-hidden="true" focusable="false">${T.join("")}</svg>`}var gt=o=>String(o).padStart(2,"0");function et(o){return`${o.getUTCFullYear()}-${gt(o.getUTCMonth()+1)}-${gt(o.getUTCDate())}`}function q(o){let[t,e,a]=o.split("-").map(Number);return new Date(Date.UTC(t,e-1,a))}function y(o,t){let e=q(o);return e.setUTCDate(e.getUTCDate()+t),et(e)}function I(o){return`${o.slice(0,7)}-01`}function P(o,t){let e=q(I(o));return e.setUTCMonth(e.getUTCMonth()+t),et(e)}function at(o){return/^\d{4}-\d{2}-\d{2}$/.test(o||"")?et(q(o))===o:!1}function R(o=new Date){let t=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Ljubljana",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(o),e=a=>t.find(n=>n.type===a).value;return`${e("year")}-${e("month")}-${e("day")}`}var ft=["latest","last7","last30","thisMonth","prevMonth","last12"];function bt(o,t,e){let a=t||y(e,-1),n=r=>a<r?r:tt(a,e);switch(o){case"latest":return{start:a,end:a};case"last7":return{start:y(a,-6),end:a};case"last30":return{start:y(a,-29),end:a};case"thisMonth":{let r=I(e);return{start:r,end:n(r)}}case"prevMonth":return{start:P(e,-1),end:y(I(e),-1)};case"last12":{let r=P(e,-11);return{start:r,end:n(r)}}default:throw new Error(`unknown preset ${o}`)}}function H(o,t){return Math.round((q(t)-q(o))/864e5)+1}function tt(o,t){return o<t?o:t}function vt(o,t,e,a,n){if(e.unit==="month"){let l=I(o);if(a<0)return{start:P(l,-e.n),end:y(l,-1)};let c=P(l,e.n);return{start:c,end:tt(y(P(c,e.n),-1),n)}}let r=e.n||H(o,t);if(a<0)return{start:y(o,-r),end:y(o,-1)};let s=tt(y(t,r),n);return{start:y(s,-(r-1)),end:s}}var $={chevronLeft:"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",chevronRight:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",refresh:"M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",history:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",menu:"M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z"};function k(o){return`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${o}"/></svg>`}var it={title:"Moj Elektro",meter:"Meter",range:"Period",from:"From",to:"To",apply:"Apply",presets:{latest:"Latest day",last7:"Last 7 days",last30:"Last 30 days",thisMonth:"This month",prevMonth:"Previous month",last12:"Last 12 months",custom:"Custom"},imported:"Imported",exported:"Exported",exportNotProvided:"Not provided for this meter",exportUnknown:"Not yet known",dailyAverage:"Daily average",dailyAverageHint:"Complete days only",peak:"Peak 15-min average demand",coverage:"Coverage",partial:"Partial period",complete:"Complete",flagged:"{n} flagged readings",noFlagged:"No quality flags",delayedTitle:"Delayed data",delayedText:"Moj Elektro publishes readings with a delay, usually the next day and sometimes later. 15-minute values are not live.",latestMeasurement:"Latest measurement",lastRefresh:"Last refresh",never:"never",refresh:"Refresh",refreshRange:"Re-download this period",exportCsv:"Export CSV",showTable:"Show table",hideTable:"Hide table",energy:"Energy (kWh)",power:"Average power (kW)",chartIntervals:"15-minute values",chartDays:"Daily totals",chartMonths:"Monthly totals",missing:"Missing",flaggedLegend:"Flagged quality",loading:"Loading\u2026",noMeters:"No meters are set up. Add the Moj Elektro Plus integration under Settings \u2192 Devices & services.",noData:"No readings are stored for this period.",noDataBackfill:"History is still downloading. Data appears as months complete.",errorTitle:"Could not load data",rangeInvalidDate:"Enter both dates.",rangeEndBeforeStart:"The end date is before the start date.",rangeTooLong:"Choose at most {max} days.",rangeTooEarly:"Moj Elektro keeps data only from {date} onwards.",rangeUnavailable:"This period cannot be shown. Choose a shorter or later period.",retry:"Retry",offline:"Home Assistant is offline. Showing the last loaded data.",backfill:"History download",backfillRunning:"Downloading month {done} of {total}",backfillComplete:"History complete",backfillError:"History download stopped: {error}",backfillRetry:"Resume download",rangeRunning:"Re-downloading: {done} of {total}",timezoneNote:"Days and months follow Europe/Ljubljana time.",costNote:"Costs are off. Enable electricity billing in the integration's options to estimate your bill.",costNoteBilling:"Costs are estimates from delayed readings and the configured tariffs; your invoice is authoritative.",billing:{title:"Electricity costs",tabs:{overview:"Bill",daily:"Daily costs",tariff:"Tariffs",history:"History"},billFor:"Bill for {month}",soFar:"{month} so far",costFor:"Cost for {range}",periodCost:"Cost for this period",inclVat:"incl. VAT",allCharges:"all charges incl. VAT",statement:"Bill for the selected period",vatPlain:"VAT",proratedPeriod:"Monthly fixed charges are counted for the days of this period only.",spansMonths:"This period spans {n} months; each month is calculated with its own prices and fixed charges.",historyHint:"Select a month to see its bill.",calculated:"Calculated",actualBill:"Your bill",actualAdd:"Add the amount from your bill",actualWhy:"to compare it with the calculation",actualLabel:"Amount on your bill, incl. VAT",actualHelp:"The total to pay, as printed on the bill.",actualSave:"Save",actualCancel:"Cancel",actualRemove:"Remove",actualEdit:"Edit",actualInvalid:"Enter the amount in euros, for example 175.42.",actualDiff:"{diff} vs calculated",actualMatches:"Matches the calculation",projectedBill:"Projected bill for {month}",estimate:"Estimate",vsPrevious:"{pct} vs previous month",monthToDate:"Month to date",through:"data through {date}",consumption:"Consumption",projectedKwh:"projected {kwh} kWh",averageDaily:"Average daily cost",variableOnly:"energy-dependent charges only",effectivePrice:"Effective price",completeDays:"{n} of {total} days complete",missingTariffs:"Some prices are missing, so totals are not shown.",stale:"Automatic prices could not be refreshed for over a week; the last known prices are used.",error:"Costs could not be calculated. Consumption data is unaffected.",noData:"No readings to price yet.",noDays:"No readings in this period.",missingPrices:"missing prices",partialDay:"partial day ({pct} %)",dailyTitle:"Daily costs",dailyNote:"Daily costs include VAT and only energy-dependent charges; monthly fixed charges are on the Bill tab.",totalInclVat:"Total incl. VAT",note:"Note",item:"Item",projected:"Projected",subtotal:"Subtotal excl. VAT",vat:"VAT {pct} %",total:"Total",prorated:"Monthly fixed charges are prorated up to the latest day with data.",powerDetail:"Contracted power:",block:"Block",excessNotCharged:"shown for information only, not charged",excessUnavailable:"cannot be calculated; not included",supplier:"Supplier and package",tariffType:"Tariff type",priceSource:"Price source",overrides:"manual overrides",network:"Network tariff",userGroup:"User group {n}",lastUpdated:"Prices last updated",manualPrices:"entered manually",currentBlock:"Current time block",currentPrice:"Current variable price",currentPriceHint:"incl. VAT, without fixed charges",unit:"Unit",dayCost:"Cost",costLegend:"Energy-dependent cost incl. VAT (\u20AC)",monthCost:"Bill",notPriced:"not priced",toDate:"to date",disclaimer:"Calculated in Home Assistant from your tariff settings. Prices without a source are never guessed.",methods:{current_month:"Average of this month's complete days",rolling_7:"Average of the last 7 complete days",rolling_30:"Average of the last 30 complete days",weekday_profile:"Weekday profile of the last 8 weeks"},kinds:{et:"Single tariff (ET)",vtmt:"Two tariffs (VT/MT)",dynamic:"Dynamic"},sources:{manual:"Entered manually",selectra:"Selectra (automatic)"},seasons:{high:"high season",low:"low season"},dayTypes:{working:"working day",work_free:"work-free day"},cat:{supplier_energy:"Electricity (supplier)",network_energy:"Network energy",network_power:"Network power",excess_power:"Excess power",contributions:"Contributions and excise",excise:"Excise duty",supplier_fee:"Supplier fee"},problems:{supplier_tariff:"Add supplier prices.",dynamic_prices:"Market prices are missing.",spot_not_in_plan:"Market prices for dynamic packages need a paid Selectra plan; the free token does not include them.",network_tariff:"No network tariff for this date.",network_blocks:"No time blocks for this date.",contributions:"Add contributions and excise duty.",vat:"VAT is missing.",contracted_power:"Add your contracted power.",contribution_power:"Add the contribution billing power.",calculation:"The calculation failed."}},time:"Time",date:"Date",month:"Month",value:"Value",quality:"Quality",adminOnly:"Only administrators can refresh data.",started:"Download started",menu:"Menu",kwh:"kWh",kw:"kW",at:"at",previousPeriod:"Previous period",nextPeriod:"Next period",previousDay:"Previous day",nextDay:"Next day",close:"Close",dayHint:"Click a day to see its 15-minute values.",monthHint:"Click a month to open it.",dayCostHint:"Energy-dependent, incl. VAT",readings:"{present} of {expected} readings"},qt={title:"Moj Elektro",meter:"Merilno mesto",range:"Obdobje",from:"Od",to:"Do",apply:"Uporabi",presets:{latest:"Zadnji dan",last7:"Zadnjih 7 dni",last30:"Zadnjih 30 dni",thisMonth:"Ta mesec",prevMonth:"Prej\u0161nji mesec",last12:"Zadnjih 12 mesecev",custom:"Po meri"},imported:"Prejeta energija",exported:"Oddana energija",exportNotProvided:"Za to merilno mesto ni na voljo",exportUnknown:"\u0160e ni znano",dailyAverage:"Dnevno povpre\u010Dje",dailyAverageHint:"Samo celotni dnevi",peak:"Najvi\u0161ja 15-min povpre\u010Dna mo\u010D",coverage:"Pokritost",partial:"Delno obdobje",complete:"Celotno",flagged:"{n} meritev z oznako kakovosti",noFlagged:"Brez oznak kakovosti",delayedTitle:"Podatki z zamikom",delayedText:"Moj Elektro objavlja meritve z zamikom, obi\u010Dajno naslednji dan, v\u010Dasih pozneje. 15-minutne vrednosti niso sprotne.",latestMeasurement:"Zadnja meritev",lastRefresh:"Zadnja osve\u017Eitev",never:"nikoli",refresh:"Osve\u017Ei",refreshRange:"Ponovno prenesi obdobje",exportCsv:"Izvozi CSV",showTable:"Prika\u017Ei tabelo",hideTable:"Skrij tabelo",energy:"Energija (kWh)",power:"Povpre\u010Dna mo\u010D (kW)",chartIntervals:"15-minutne vrednosti",chartDays:"Dnevne vsote",chartMonths:"Mese\u010Dne vsote",missing:"Manjka",flaggedLegend:"Oznaka kakovosti",loading:"Nalaganje\u2026",noMeters:"Ni nastavljenih merilnih mest. Dodajte integracijo Moj Elektro Plus pod Nastavitve \u2192 Naprave in storitve.",noData:"Za to obdobje ni shranjenih meritev.",noDataBackfill:"Zgodovina se \u0161e prena\u0161a. Podatki se prika\u017Eejo, ko so meseci preneseni.",errorTitle:"Podatkov ni bilo mogo\u010De nalo\u017Eiti",rangeInvalidDate:"Vnesite oba datuma.",rangeEndBeforeStart:"Kon\u010Dni datum je pred za\u010Detnim.",rangeTooLong:"Izberite najve\u010D {max} dni.",rangeTooEarly:"Moj Elektro hrani podatke \u0161ele od {date} naprej.",rangeUnavailable:"Tega obdobja ni mogo\u010De prikazati. Izberite kraj\u0161e ali poznej\u0161e obdobje.",retry:"Poskusi znova",offline:"Home Assistant ni povezan. Prikazani so nazadnje nalo\u017Eeni podatki.",backfill:"Prenos zgodovine",backfillRunning:"Prena\u0161am mesec {done} od {total}",backfillComplete:"Zgodovina je prenesena",backfillError:"Prenos zgodovine se je ustavil: {error}",backfillRetry:"Nadaljuj prenos",rangeRunning:"Ponovni prenos: {done} od {total}",timezoneNote:"Dnevi in meseci so po \u010Dasu Europe/Ljubljana.",costNote:"Stro\u0161ki so izklopljeni. Obra\u010Dun elektrike vklopite v mo\u017Enostih integracije, da dobite oceno ra\u010Duna.",costNoteBilling:"Stro\u0161ki so ocena iz zakasnjenih meritev in nastavljenih tarif; merodajen je va\u0161 ra\u010Dun.",billing:{title:"Stro\u0161ki elektrike",tabs:{overview:"Ra\u010Dun",daily:"Dnevni stro\u0161ki",tariff:"Tarife",history:"Zgodovina"},billFor:"Ra\u010Dun za {month}",soFar:"{month} do zdaj",costFor:"Stro\u0161ek za {range}",periodCost:"Stro\u0161ek v tem obdobju",inclVat:"z DDV",allCharges:"vse postavke z DDV",statement:"Ra\u010Dun za izbrano obdobje",vatPlain:"DDV",proratedPeriod:"Mese\u010Dne fiksne postavke so upo\u0161tevane samo za dni tega obdobja.",spansMonths:"Obdobje zajema {n} mesecev; vsak mesec je izra\u010Dunan s svojimi cenami in fiksnimi postavkami.",historyHint:"Izberite mesec za prikaz njegovega ra\u010Duna.",calculated:"Izra\u010Dunano",actualBill:"Va\u0161 ra\u010Dun",actualAdd:"Vnesite znesek s svojega ra\u010Duna",actualWhy:"za primerjavo z izra\u010Dunom",actualLabel:"Znesek na ra\u010Dunu z DDV",actualHelp:"Skupni znesek za pla\u010Dilo, kot je na ra\u010Dunu.",actualSave:"Shrani",actualCancel:"Prekli\u010Di",actualRemove:"Odstrani",actualEdit:"Uredi",actualInvalid:"Vnesite znesek v evrih, na primer 175,42.",actualDiff:"{diff} glede na izra\u010Dun",actualMatches:"Se ujema z izra\u010Dunom",projectedBill:"Napoved ra\u010Duna za {month}",estimate:"Ocena",vsPrevious:"{pct} glede na prej\u0161nji mesec",monthToDate:"Mesec do zdaj",through:"podatki do {date}",consumption:"Poraba",projectedKwh:"napoved {kwh} kWh",averageDaily:"Povpre\u010Dni dnevni stro\u0161ek",variableOnly:"samo od porabe odvisne postavke",effectivePrice:"Dejanska cena",completeDays:"popolnih dni: {n} od {total}",missingTariffs:"Nekatere cene manjkajo, zato skupni zneski niso prikazani.",stale:"Samodejnih cen ve\u010D kot teden ni bilo mogo\u010De osve\u017Eiti; uporabljajo se zadnje znane cene.",error:"Stro\u0161kov ni bilo mogo\u010De izra\u010Dunati. Podatki o porabi so nespremenjeni.",noData:"Ni \u0161e meritev za izra\u010Dun.",noDays:"V tem obdobju ni meritev.",missingPrices:"manjkajo cene",partialDay:"nepopoln dan ({pct} %)",dailyTitle:"Dnevni stro\u0161ki",dailyNote:"Dnevni stro\u0161ki vklju\u010Dujejo DDV in samo od porabe odvisne postavke; mese\u010Dne fiksne postavke so na zavihku Ra\u010Dun.",totalInclVat:"Skupaj z DDV",note:"Opomba",item:"Postavka",projected:"Napoved",subtotal:"Skupaj brez DDV",vat:"DDV {pct} %",total:"Skupaj",prorated:"Mese\u010Dne fiksne postavke so sorazmerno upo\u0161tevane do zadnjega dne s podatki.",powerDetail:"Dogovorjena mo\u010D:",block:"Blok",excessNotCharged:"samo informativno, ne zara\u010Duna se",excessUnavailable:"ni mogo\u010De izra\u010Dunati; ni vklju\u010Deno",supplier:"Dobavitelj in paket",tariffType:"Vrsta tarife",priceSource:"Vir cen",overrides:"ro\u010Dne spremembe",network:"Omre\u017Enina",userGroup:"Uporabni\u0161ka skupina {n}",lastUpdated:"Zadnja posodobitev cen",manualPrices:"vnesene ro\u010Dno",currentBlock:"Trenutni \u010Dasovni blok",currentPrice:"Trenutna spremenljiva cena",currentPriceHint:"z DDV, brez fiksnih postavk",unit:"Enota",dayCost:"Stro\u0161ek",costLegend:"Od porabe odvisni stro\u0161ek z DDV (\u20AC)",monthCost:"Ra\u010Dun",notPriced:"brez cene",toDate:"do zdaj",disclaimer:"Izra\u010Dunano v Home Assistantu iz va\u0161ih nastavitev tarif. Cene brez vira se nikoli ne ugibajo.",methods:{current_month:"Povpre\u010Dje popolnih dni tega meseca",rolling_7:"Povpre\u010Dje zadnjih 7 popolnih dni",rolling_30:"Povpre\u010Dje zadnjih 30 popolnih dni",weekday_profile:"Profil po dnevih v tednu (zadnjih 8 tednov)"},kinds:{et:"Enotna tarifa (ET)",vtmt:"Dve tarifi (VT/MT)",dynamic:"Dinami\u010Dna"},sources:{manual:"Vnesene ro\u010Dno",selectra:"Selectra (samodejno)"},seasons:{high:"vi\u0161ja sezona",low:"ni\u017Eja sezona"},dayTypes:{working:"delovni dan",work_free:"dela prost dan"},cat:{supplier_energy:"Elektri\u010Dna energija (dobavitelj)",network_energy:"Omre\u017Enina za energijo",network_power:"Omre\u017Enina za mo\u010D",excess_power:"Prese\u017Ena mo\u010D",contributions:"Prispevki in tro\u0161arina",excise:"Tro\u0161arina",supplier_fee:"Nadomestilo dobavitelja"},problems:{supplier_tariff:"Dodajte cene dobavitelja.",dynamic_prices:"Manjkajo borzne cene.",spot_not_in_plan:"Borzne cene za dinami\u010Dne pakete zahtevajo pla\u010Dljiv paket Selectra; brezpla\u010Dni \u017Eeton jih ne vklju\u010Duje.",network_tariff:"Za ta datum ni omre\u017Enine.",network_blocks:"Za ta datum ni \u010Dasovnih blokov.",contributions:"Dodajte prispevke in tro\u0161arino.",vat:"Manjka DDV.",contracted_power:"Dodajte dogovorjeno mo\u010D.",contribution_power:"Dodajte obra\u010Dunsko mo\u010D za prispevek.",calculation:"Izra\u010Dun ni uspel."}},time:"\u010Cas",date:"Datum",month:"Mesec",value:"Vrednost",quality:"Kakovost",adminOnly:"Podatke lahko osve\u017Eijo le skrbniki.",started:"Prenos se je za\u010Del",menu:"Meni",kwh:"kWh",kw:"kW",at:"ob",previousPeriod:"Prej\u0161nje obdobje",nextPeriod:"Naslednje obdobje",previousDay:"Prej\u0161nji dan",nextDay:"Naslednji dan",close:"Zapri",dayHint:"Kliknite dan za prikaz 15-minutnih vrednosti.",monthHint:"Kliknite mesec, da ga odprete.",dayCostHint:"Od porabe odvisno, z DDV",readings:"{present} od {expected} meritev"},Ht={en:it,sl:qt};function B(o){return(o?.locale?.language||o?.language||"en").toLowerCase().startsWith("sl")?"sl":"en"}function G(o){let t=Ht[o]||it;return(e,a={})=>{let n=e.split(".").reduce((r,s)=>r?.[s],t)??e.split(".").reduce((r,s)=>r?.[s],it)??e;return String(n).replace(/\{(\w+)\}/g,(r,s)=>String(a[s]??""))}}var Y="mojelektro-plus-day-dialog",Bt="mojelektro_plus",Vt=`
:host {
  --me-import: var(--energy-grid-consumption-color, #488fc2);
  --me-export: var(--energy-grid-return-color, #8353d1);
  --me-flagged: var(--warning-color, #ffa600);
  --me-missing: var(--disabled-text-color, #bdbdbd);
  --me-line: var(--divider-color, rgba(0, 0, 0, 0.12));
  --me-quiet: var(--secondary-text-color, #727272);
  --me-hover: rgba(var(--rgb-primary-text-color, 33, 33, 33), 0.06);
  --me-press: rgba(var(--rgb-primary-color, 3, 169, 244), 0.14);
  font-family: var(--ha-font-family-body, Roboto, sans-serif);
}
* { box-sizing: border-box; }
dialog {
  width: min(960px, calc(100vw - 48px)); max-width: none; max-height: calc(100vh - 48px);
  padding: 0; border: 0; overflow: auto;
  background: var(--card-background-color, #fff); color: var(--primary-text-color, #212121);
  border-radius: var(--ha-dialog-border-radius, 24px); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
}
dialog::backdrop { background: rgba(0, 0, 0, 0.5); }
dialog:focus { outline: none; }
.inner { padding: 12px 24px 24px; display: grid; gap: 16px; }
.ic { width: 20px; height: 20px; fill: currentColor; flex: none; }
button {
  font: inherit; font-size: 14px; font-weight: 500; cursor: pointer;
  border-radius: 18px; padding: 0 16px; min-height: 36px;
  border: 1px solid var(--me-line); background: transparent; color: var(--primary-text-color);
}
button:disabled { opacity: 0.45; cursor: default; }
button:focus-visible, #chart:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
.chip { font-weight: 400; }
.chip:not(:disabled):hover { background: var(--me-hover); }
.chip[aria-pressed="true"] { background: var(--me-press); color: var(--primary-color); border-color: transparent; font-weight: 500; }
.icon-btn { display: inline-grid; place-items: center; width: 40px; min-height: 40px; padding: 0; border: 0; border-radius: 50%; }
.icon-btn:not(:disabled):hover { background: var(--me-hover); }
.text-btn { border: 0; color: var(--primary-color); padding: 0 12px; }
.head { display: flex; align-items: center; gap: 4px; margin: 0 -8px; }
.head h2 { font-size: 22px; font-weight: 400; margin: 0 4px; text-wrap: balance; }
.head .close { margin-left: auto; }
h3 { font-size: 16px; font-weight: 500; margin: 0; }
.figures {
  margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px 24px;
  padding-bottom: 16px; border-bottom: 1px solid var(--me-line);
}
.figures div { display: grid; gap: 4px; align-content: start; }
.figures dt { font-size: 13px; color: var(--me-quiet); }
.figures dd { margin: 0; font-size: 28px; line-height: 1.15; font-variant-numeric: tabular-nums; }
.figures small { font-size: 0.5em; color: var(--me-quiet); }
.sub { display: block; font-size: 13px; color: var(--me-quiet); margin-top: 4px; }
.pill { display: inline-block; padding: 2px 10px; border-radius: 10px; font-size: 12px; font-weight: 500; }
.pill.ok { color: var(--success-color, #43a047); background: rgba(var(--rgb-success-color, 67, 160, 71), 0.14); }
.pill.partial { color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.22); }
.chart-head { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; margin-bottom: -8px; }
.seg { display: flex; flex-wrap: wrap; gap: 6px; }
.chart-wrap { width: 100%; overflow: hidden; }
#chart { width: 100%; border-radius: 8px; }
svg:not(.ic) { display: block; max-width: 100%; height: auto; }
svg .grid { stroke: var(--me-line); stroke-width: 1; }
svg .zero { stroke: var(--me-quiet); stroke-width: 1; }
svg .axis { fill: var(--me-quiet); font-size: 11px; font-variant-numeric: tabular-nums; }
svg .bar.import { fill: var(--me-import); }
svg .bar.export { fill: var(--me-export); }
svg .bar.flagged { fill: var(--me-flagged); }
svg .missing { fill: var(--me-missing); }
svg .active { stroke: var(--primary-text-color); stroke-width: 1.5; }
svg .hit { fill: transparent; }
.tooltip { min-height: 22px; font-size: 13px; margin-top: 6px; font-variant-numeric: tabular-nums; }
.banner { padding: 10px 14px; border-radius: 8px; border: 1px solid currentColor; color: var(--error-color, #db4437); }
.state { padding: 32px 16px; text-align: center; color: var(--me-quiet); }
.loading { opacity: 0.55; transition: opacity 0.2s ease-out; }
@media (max-width: 720px) {
  dialog {
    width: 100vw; max-height: 92vh; margin: auto 0 0; border-radius: 20px 20px 0 0;
  }
  .inner { padding: 8px 16px max(24px, env(safe-area-inset-bottom)); }
  .head h2 { font-size: 18px; }
  .figures { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .figures dd { font-size: 22px; }
}
@media (prefers-reduced-motion: reduce) { .loading { transition: none; } }
`,nt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._seq=0,this._mode="energy",this._active=null,this._width=600,this.shadowRoot.innerHTML=`<style>${Vt}</style><dialog aria-labelledby="title" tabindex="-1"></dialog>`,this._dialog=this.shadowRoot.querySelector("dialog"),this._dialog.addEventListener("close",()=>this._closed()),this._dialog.addEventListener("click",t=>this._onClick(t)),this._dialog.addEventListener("keydown",t=>this._onKey(t)),this._dialog.addEventListener("pointermove",t=>this._onPointer(t))}open({hass:t,meter:e,date:a,narrow:n=!1}){this._hass=t,this._meter=e,this._date=a,this._narrow=n,this._t=G(B(t)),this._lang=B(t),this._data=null,this._cost=void 0,this.isConnected||document.body.appendChild(this),typeof ResizeObserver<"u"&&!this._resize&&(this._resize=new ResizeObserver(r=>{let s=Math.floor(r[0].contentRect.width);s&&Math.abs(s-this._width)>4&&(this._width=s,this._renderChart())})),this._render(),this._dialog.open||(typeof this._dialog.showModal=="function"?this._dialog.showModal():this._dialog.setAttribute("open","")),this._dialog.focus({preventScroll:!0}),this._load()}close(){this._dialog.open&&typeof this._dialog.close=="function"?this._dialog.close():this._closed()}_closed(){this.isConnected&&(this._seq+=1,this._resize?.disconnect(),this._dialog.removeAttribute("open"),this.remove(),this.dispatchEvent(new Event("closed")))}get date(){return this._date}_ws(t,e){return this._hass.callWS({type:`${Bt}/${t}`,entry_id:this._meter.entry_id,...e})}get _bounds(){let t=this._meter?.earliest_allowed||"0000-01-01",e=this._meter?.latest_day||y(R(),-1);return{prev:this._date>t,next:this._date<e}}_step(t){let e=this._bounds;t<0&&!e.prev||t>0&&!e.next||(this._date=y(this._date,t),this._active=null,this._load())}async _load(){let t=++this._seq,e=this._date;this._loading=!0,this._error=null,this._render();let a=this._meter?.billing_enabled?this._ws("billing",{start:e,end:e}).then(n=>{if(!n?.enabled)return;let r=(n.days||[]).find(s=>s.date===e);return r?r.variable_incl_vat:void 0}).catch(()=>{}):Promise.resolve(void 0);try{let n=await this._ws("data",{start:e,end:e,resolution:"auto"});if(t!==this._seq)return;this._data=n,this._active!=null&&this._active>=n.points.length&&(this._active=null)}catch(n){if(t!==this._seq)return;this._error=n?.code==="invalid_format"?this._t("rangeUnavailable"):n?.message||String(n),this._data&&this._data.start!==e&&(this._data=null,this._active=null)}this._cost=await a,t===this._seq&&(this._loading=!1,this._render())}_onClick(t){if(t.target===this._dialog){this.close();return}let e=t.target.closest("[data-action]");if(e){let n=e.dataset.action;n==="close"?this.close():n==="step"?this._step(Number(e.dataset.dir)):n==="retry"?this._load():n==="mode"&&(this._mode=e.dataset.mode,this._render());return}let a=t.target.closest("[data-i]");a&&(this._active=Number(a.dataset.i),this._renderChart())}_onKey(t){if(t.key==="Escape"&&typeof this._dialog.showModal!="function"){t.preventDefault(),this.close();return}if(t.target.id!=="chart")return;let e=this._data?.points?.length||0;if(!e)return;let a=this._active??-1;if(t.key==="ArrowRight")a=Math.min(e-1,a+1);else if(t.key==="ArrowLeft")a=Math.max(0,a<0?e-1:a-1);else if(t.key==="Home")a=0;else if(t.key==="End")a=e-1;else return;t.preventDefault(),this._active=a,this._renderChart()}_onPointer(t){if(t.pointerType==="touch")return;let e=t.target.closest?.("rect.hit");if(!e)return;let a=Number(e.dataset.i);a!==this._active&&(this._active=a,this._renderChart())}_fmt(t=2,e=0){return f(this._lang,t,e)}_hasAny(){return!!this._data?.points?.some(t=>t.import!=null)}_chartSvg(){let t=this._data;return K({points:t.points,resolution:t.resolution,mode:this._mode,width:Math.max(260,this._width),height:this._narrow?180:240,active:this._active,label:e=>t.resolution==="interval"?C(this._lang,e.end):v(this._lang,e.start),fmt:this._fmt(2)})}_tooltip(){let t=this._t,e=this._data,a=e?.points?.[this._active];if(!a)return"";let n=e.resolution==="interval"&&this._mode==="power",r=this._fmt(3),s=c=>c==null?i(t("missing")):`${r(n?c*4:c)} ${t(n?"kw":"kwh")}`,l=(a.import_q||[]).map(c=>this._meter?.qualities?.[c]||c).join(", ");return`<strong>${i(j(this._lang,a.start))} \u2013 ${i(C(this._lang,a.end))}</strong> \xB7 ${i(t("imported"))}: ${s(a.import)}${a.export!==void 0?` \xB7 ${i(t("exported"))}: ${s(a.export)}`:""}${l?` \xB7 ${i(l)}`:""}`}_renderChart(){let t=this.shadowRoot.getElementById("chart"),e=this.shadowRoot.getElementById("tooltip");!t||!this._hasAny()||(t.innerHTML=this._chartSvg(),e&&(e.innerHTML=this._tooltip()))}_body(){let t=this._t,e=this._data;if(this._error&&!e)return`<div class="banner" role="alert">${i(this._error)} <button class="text-btn" data-action="retry">${i(t("retry"))}</button></div>`;if(!e)return`<div class="state" role="status">${i(t("loading"))}</div>`;let a=this._fmt(2,2),n=e.summary,r=n.import,s=this._hasAny(),l=r.complete?`<span class="pill ok">${i(t("complete"))}</span>`:`<span class="pill partial">${i(t("partial"))} \xB7 ${this._fmt(1)(r.coverage)} %</span>`,c=e.export_status==="available"?`<div><dt>${i(t("exported"))}</dt><dd>${a(n.export?.total)} <small>${t("kwh")}</small></dd></div>`:"",d=n.peak?`${a(n.peak.power_kw)} <small>${t("kw")}</small><span class="sub">${i(t("at"))} ${i(C(this._lang,n.peak.interval_end))}</span>`:"\u2014",p=this._cost===void 0?"":`<div><dt>${i(t("billing.dayCost"))}</dt><dd>${this._cost==null?`<span class="sub">${i(t("billing.notPriced"))}</span>`:`${a(this._cost)} \u20AC`}<span class="sub">${i(t("dayCostHint"))}</span></dd></div>`,h=this._loading?"loading":"";return`
      ${this._error?`<div class="banner" role="alert">${i(this._error)}</div>`:""}
      <dl class="figures ${h}" aria-live="polite">
        <div><dt>${i(t("imported"))}</dt><dd>${a(r.total)} <small>${t("kwh")}</small>
          <span class="sub">${l} ${i(t("readings",{present:r.present,expected:r.expected}))}${r.flagged?` \xB7 ${i(t("flagged",{n:r.flagged}))}`:""}</span></dd></div>
        ${c}
        <div><dt>${i(t("peak"))}</dt><dd>${d}</dd></div>
        ${p}
      </dl>
      <div class="chart-head">
        <h3>${i(t("chartIntervals"))}</h3>
        ${e.resolution==="interval"?`<div role="group" class="seg" aria-label="${i(t("chartIntervals"))}">
                <button class="chip" data-action="mode" data-mode="energy" aria-pressed="${this._mode==="energy"}">${i(t("energy"))}</button>
                <button class="chip" data-action="mode" data-mode="power" aria-pressed="${this._mode==="power"}">${i(t("power"))}</button>
              </div>`:""}
      </div>
      ${s?"":`<div class="state">${i(t("noData"))}</div>`}
      <div id="chart-wrap" class="chart-wrap ${h}">
        <div id="chart" tabindex="0" role="group" aria-roledescription="chart" aria-label="${i(t("chartIntervals"))}">${s?this._chartSvg():""}</div>
        <div id="tooltip" class="tooltip" aria-live="polite">${s?this._tooltip():""}</div>
      </div>`}_render(){let t=this._t,e=this._bounds,a=v(this._lang,this._date,{weekday:"long",day:"numeric",month:"long",year:"numeric"}),n=this._focusKey();this._dialog.innerHTML=`
      <div class="inner">
        <div class="head">
          <button class="icon-btn" data-action="step" data-dir="-1" aria-label="${i(t("previousDay"))}" ${e.prev?"":"disabled"}>${k($.chevronLeft)}</button>
          <h2 id="title" aria-live="polite">${i(a)}</h2>
          <button class="icon-btn" data-action="step" data-dir="1" aria-label="${i(t("nextDay"))}" ${e.next?"":"disabled"}>${k($.chevronRight)}</button>
          <button class="icon-btn close" data-action="close" aria-label="${i(t("close"))}">${k($.close)}</button>
        </div>
        ${this._body()}
      </div>`,this._restoreFocus(n);let r=this.shadowRoot.getElementById("chart-wrap");this._resize&&(this._resize.disconnect(),r&&this._resize.observe(r))}_focusKey(){let t;try{t=this.shadowRoot.activeElement}catch{return null}return!t||t===this._dialog?null:t.id?`#${t.id}`:["data-action","data-dir","data-mode"].filter(e=>t.hasAttribute(e)).map(e=>`[${e}="${t.getAttribute(e)}"]`).join("")||null}_restoreFocus(t){if(!t)return;let e=this.shadowRoot.querySelector(t);e&&!e.disabled?e.focus({preventScroll:!0}):this._dialog.focus({preventScroll:!0})}};customElements.get(Y)||customElements.define(Y,nt);var _t=`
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
.legend .hint { margin-left: auto; }
#chart.drill .hit { cursor: pointer; }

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
  .legend .hint { margin-left: 0; flex-basis: 100%; }
}
@media (prefers-reduced-motion: reduce) { .loading { transition: none; } }
`;var yt="mojelektro_plus",$t="mojelektro_plus.selected_meter",xt=3e3,Ot=40,Ut={latest:{unit:"day",n:1},last7:{unit:"day",n:7},last30:{unit:"day",n:30},thisMonth:{unit:"month",n:1},prevMonth:{unit:"month",n:1},last12:{unit:"month",n:12}},Ft=new Set(["unknown_command","not_found"]),wt=800;function Zt(){try{return window.localStorage.getItem($t)}catch{return null}}function Wt(o){try{window.localStorage.setItem($t,o)}catch{}}var rt=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._state={status:"loading",meters:[],entryId:null,preset:"thisMonth",start:null,end:null,data:null,dataLoading:!1,error:null,mode:"energy",showTable:!1,active:null,notice:null,draft:null,billing:null,billingError:null,billingTab:"overview",actualEdit:null,measure:"kwh"},this._seq=0,this._startRetries=0,this._width=640,this._onClick=this._onClick.bind(this),this._onChange=this._onChange.bind(this),this._onKey=this._onKey.bind(this),this._onPointer=this._onPointer.bind(this),this._onInput=this._onInput.bind(this),this.shadowRoot.addEventListener("click",this._onClick),this.shadowRoot.addEventListener("input",this._onInput),this.shadowRoot.addEventListener("change",this._onChange),this.shadowRoot.addEventListener("keydown",this._onKey),this.shadowRoot.addEventListener("pointermove",this._onPointer)}set hass(t){let e=!this._hass,a=this._hass?.connected!==!1,n=this._lang;if(this._hass=t,this._lang=B(t),this._t=G(this._lang),e){this._init();return}(n!==this._lang||a!==(t.connected!==!1))&&(this._render(),!a&&t.connected!==!1&&this._reload()),this._menu&&(this._menu.hass=t)}get hass(){return this._hass}set narrow(t){let e=this._narrow!==t;this._narrow=t,e&&this._hass&&this._render()}set panel(t){this._panel=t}set route(t){this._route=t}connectedCallback(){!this._resize&&typeof ResizeObserver<"u"&&(this._resize=new ResizeObserver(t=>{let e=Math.floor(t[0].contentRect.width);e&&Math.abs(e-this._width)>4&&(this._width=e,this._renderChartOnly())})),this._hass&&!this._unsub&&this._initialised&&this._subscribe()}disconnectedCallback(){this._resize?.disconnect(),this._dayDialog?.close(),this._unsubscribe(),clearTimeout(this._debounce),clearTimeout(this._subRetry),clearTimeout(this._loadRetry)}_ws(t,e={}){return this._hass.callWS({type:`${yt}/${t}`,...e})}async _init(){this._initialised=!0,this._render(),this._subscribe(),await this._loadMeters(!0)}async _subscribe(){if(!(this._unsub||!this._hass?.connection))try{this._unsub=await this._hass.connection.subscribeMessage(t=>this._onServerUpdate(t),{type:`${yt}/subscribe`})}catch{this._unsub=null,clearTimeout(this._subRetry),this.isConnected&&(this._subRetry=setTimeout(()=>this._subscribe(),xt))}}_unsubscribe(){if(this._unsub){let t=this._unsub;this._unsub=null,Promise.resolve(t()).catch(()=>{})}}_onServerUpdate(t){if(!t||t.entry_id!==this._state.entryId){this._loadMeters(!1);return}clearTimeout(this._debounce),this._debounce=setTimeout(()=>this._reload(),800)}async _reload(){await this._loadMeters(!1),this._state.start&&await this._loadData()}async _loadMeters(t){try{let e=await this._ws("meters");this._startRetries=0;let a=e.meters||[],n=this._state;if(n.meters=a,!a.length){n.status="empty",this._render();return}if(!a.some(r=>r.entry_id===n.entryId)){let r=Zt();n.entryId=a.some(s=>s.entry_id===r)?r:a[0].entry_id}if(n.status="ready",t){this._applyPreset(this._defaultPreset());return}this._render()}catch(e){if(Ft.has(e?.code)&&this._startRetries<Ot){this._startRetries+=1,clearTimeout(this._loadRetry),this._loadRetry=setTimeout(()=>this._loadMeters(t),xt);return}this._state.status="error",this._state.error=e?.message||String(e),this._render()}}get _meter(){return this._state.meters.find(t=>t.entry_id===this._state.entryId)||null}_defaultPreset(){let t=this._meter?.latest_day;return t&&t<I(R())?"prevMonth":"thisMonth"}_applyPreset(t){let e=this._state,a=bt(t,this._meter?.latest_day,R());e.preset=t,e.start=a.start,e.end=a.end,e.unit=Ut[t],e.customOpen=!1,e.active=null,e.notice=null,e.draft=null,this._loadData()}_showMonth(t){let e=this._state,[a,n]=t.split("-").map(Number),r=new Date(Date.UTC(a,n,0)).getUTCDate(),{last:s}=this._stepBounds(),l=`${t}-${String(r).padStart(2,"0")}`;s&&l>s&&(l=s),e.preset="custom",e.start=`${t}-01`,e.end=l,e.unit={unit:"month",n:1},e.billingTab="overview",e.customOpen=!1,e.active=null,e.notice=null,e.draft=null,this._loadData()}_stepBounds(){let t=this._state;if(!t.start)return{prev:!1,next:!1};let e=this._meter,a=e?.latest_day||y(R(),-1),n=e?.earliest_allowed||"0000-01-01";return{prev:t.start>n,next:t.end<a,first:n,last:a}}_step(t){let e=this._state,a=this._stepBounds();if(t<0&&!a.prev||t>0&&!a.next)return;let n=e.unit||{unit:"day",n:H(e.start,e.end)},r=vt(e.start,e.end,n,t,a.last);e.start=r.start,e.end=r.end,e.unit=n,e.preset="custom",e.active=null,e.notice=null,e.draft=null,this._loadData()}_errorText(t){return t?.code==="invalid_format"?this._t("rangeUnavailable"):t?.message||String(t)}async _loadData(){let t=this._state;if(!t.entryId||!t.start)return;t.actualEdit&&t.actualEdit.month!==t.start.slice(0,7)&&(t.actualEdit=null);let e=++this._seq;t.dataLoading=!0,t.error=null,this._render();try{let a=await this._ws("data",{entry_id:t.entryId,start:t.start,end:t.end,resolution:"auto"});if(e!==this._seq)return;t.data=a,t.dataLoading=!1,this._loadBilling(e),t.active!=null&&t.active>=a.points.length&&(t.active=null)}catch(a){if(e!==this._seq)return;t.dataLoading=!1,t.error=this._errorText(a),t.data&&(t.data.start!==t.start||t.data.end!==t.end)&&(t.data=null,t.active=null)}this._render()}get _billingOn(){return!!this._meter?.billing_enabled}async _loadBilling(t){let e=this._state;if(!this._billingOn){e.billing=null,e.billingError=null,e.measure="kwh";return}try{let a=await this._ws("billing",{entry_id:e.entryId,start:e.start,end:e.end});if(t!==this._seq)return;e.billing=a.enabled?a:null,e.billingError=null}catch(a){if(t!==this._seq)return;e.billingError=this._errorText(a)}this._render()}_onClick(t){let e=this._state,a=t.target.closest("[data-action]");if(!a){let r=t.target.closest("[data-i]");if(!r)return;this._drill(Number(r.dataset.i));return}let n=a.dataset.action;if(n==="preset")this._applyPreset(a.dataset.preset);else if(n==="step")this._step(Number(a.dataset.dir));else if(n==="custom")e.customOpen=!e.customOpen,this._render(),e.customOpen&&this.shadowRoot.getElementById("start")?.focus();else if(n==="apply-range")this._applyCustom();else if(n==="retry")e.status==="error"?this._init():this._loadData();else if(n==="refresh")this._refresh(!1);else if(n==="refresh-range")this._refresh(!0);else if(n==="backfill")this._backfill();else if(n==="csv")this._csv();else if(n==="mode")e.mode=a.dataset.mode,this._render();else if(n==="measure")e.measure=a.dataset.measure,this._render();else if(n==="billing-tab")e.billingTab=a.dataset.tab,this._render(),this.shadowRoot.getElementById(`billing-tab-${e.billingTab}`)?.focus();else if(n==="billing-month")this._showMonth(a.dataset.month);else if(n==="actual-edit"){let r=e.billing?.period?.first?.slice(0,7),s=e.billing?.actual_bills?.[r];e.actualEdit={month:r,value:s!=null?f(this._lang,2,2)(s):""},this._render();let l=this.shadowRoot.getElementById("actual-total");l?.focus(),l?.select()}else n==="actual-cancel"?this._closeActual():n==="actual-save"?this._saveActual(!1):n==="actual-remove"?this._saveActual(!0):n==="table"?(e.showTable=!e.showTable,this._render()):n==="menu"&&this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}_onInput(t){let e=this._state.actualEdit;t.target.id==="actual-total"&&e&&(e.value=t.target.value)}_closeActual(){this._state.actualEdit=null,this._render(),this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus()}async _saveActual(t){let e=this._state,a=e.actualEdit;if(!a||a.saving)return;let n=t?null:dt(a.value);if(!t&&(n==null||Number.isNaN(n))){a.error=this._t("billing.actualInvalid"),this._render(),this.shadowRoot.getElementById("actual-total")?.focus();return}a.saving=!0,a.error=null,this._render();try{let r=await this._ws("actual_bill",{entry_id:e.entryId,month:a.month,total:n});if(e.billing){let s={...e.billing.actual_bills||{}};r.total==null?delete s[a.month]:s[a.month]=r.total,e.billing={...e.billing,actual_bills:s,months:(e.billing.months||[]).map(l=>l.month===a.month?{...l,actual:r.total}:l)}}e.actualEdit=null,this._render(),this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus()}catch(r){if(e.actualEdit!==a)return;a.saving=!1,a.error=this._errorText(r),this._render(),this.shadowRoot.getElementById("actual-total")?.focus()}}_onChange(t){t.target.id==="meter"&&(this._state.entryId=t.target.value,Wt(t.target.value),this._state.data=null,this._state.billing=null,this._dayDialog?.close(),this._applyPreset(this._state.preset==="custom"?this._defaultPreset():this._state.preset))}_chartKey(t,e,a){let n=e??-1;if(t==="ArrowRight")return Math.min(a-1,n+1);if(t==="ArrowLeft")return Math.max(0,n<0?a-1:n-1);if(t==="Home")return 0;if(t==="End")return a-1}_onKey(t){let e=this._state;if(t.target.id==="chart"){let a=e.data?.points?.length||0;if(!a)return;if((t.key==="Enter"||t.key===" ")&&e.active!=null&&this._drillable){t.preventDefault(),this._drill(e.active);return}let n=this._chartKey(t.key,e.active,a);if(n===void 0)return;t.preventDefault(),e.active=n,this._renderChartOnly()}else(t.target.id==="start"||t.target.id==="end")&&t.key==="Enter"?this._applyCustom():t.target.id==="actual-total"&&(t.key==="Enter"||t.key==="Escape")&&(t.preventDefault(),t.key==="Enter"?this._saveActual(!1):this._closeActual())}_onPointer(t){if(t.pointerType==="touch")return;let e=t.target.closest?.("rect.hit");if(!e)return;let a=Number(e.dataset.i);a!==this._state.active&&(this._state.active=a,this._renderChartOnly())}get _drillable(){let t=this._state.data?.resolution;return t==="day"||t==="month"}_drill(t){let e=this._state,a=e.data?.points?.[t];a&&(e.data.resolution==="day"?this._openDay(a.start):e.data.resolution==="month"?this._showMonth(a.start.slice(0,7)):(e.active=t,this._renderChartOnly()))}_openDay(t){this._dayDialog?.close();let e=document.createElement(Y);e.addEventListener("closed",()=>{this._dayDialog===e&&(this._dayDialog=null),this.shadowRoot.getElementById("chart")?.focus({preventScroll:!0})}),this._dayDialog=e,e.open({hass:this._hass,meter:this._meter,date:t,narrow:this._narrow})}_applyCustom(){let t=this.shadowRoot,e=t.getElementById("start")?.value,a=t.getElementById("end")?.value,n=this._state,r=this._rangeProblem(e,a);if(r){n.draft={start:e,end:a},n.customOpen=!0,n.notice={kind:"error",text:r,field:!0},this._render(),this.shadowRoot.getElementById(r===this._t("rangeEndBeforeStart")?"end":"start")?.focus();return}n.preset="custom",n.start=e,n.end=a,n.unit={unit:"day",n:H(e,a)},n.notice=null,n.draft=null,n.active=null,this._loadData()}_rangeProblem(t,e){let a=this._t;if(!at(t)||!at(e))return a("rangeInvalidDate");if(e<t)return a("rangeEndBeforeStart");if(H(t,e)>wt)return a("rangeTooLong",{max:wt});let n=this._meter?.earliest_allowed;return n&&e<n?a("rangeTooEarly",{date:v(this._lang,n,{dateStyle:"medium"})}):null}async _refresh(t){let e=this._state;try{let a={entry_id:e.entryId};t&&Object.assign(a,{start:e.start,end:e.end}),await this._ws("refresh",a),e.notice={kind:"info",text:this._t("started")}}catch(a){e.notice={kind:"error",text:this._errorText(a)}}this._render(),this._reload()}async _backfill(){try{await this._ws("backfill",{entry_id:this._state.entryId})}catch(t){this._state.notice={kind:"error",text:this._errorText(t)}}this._reload()}async _csv(){let t=this._state;try{let e=t.data?.resolution||"auto",a=await this._ws("csv",{entry_id:t.entryId,start:t.start,end:t.end,resolution:e}),n=new Blob([a.csv],{type:"text/csv;charset=utf-8"}),r=URL.createObjectURL(n),s=document.createElement("a");s.href=r,s.download=a.filename,this.shadowRoot.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}catch(e){t.notice={kind:"error",text:this._errorText(e)},this._render()}}_fmt(t=2,e=0){return f(this._lang,t,e)}_pointLabel(t,e=!0){let a=this._state.data?.resolution;return a==="interval"?C(this._lang,t.end):a==="month"?A(this._lang,t.start):e?v(this._lang,t.start):v(this._lang,t.start,{dateStyle:"medium"})}_render(){let t=this._t,e=this._state,a=this._hass?.connected===!1,n=e.status==="loading"?`<div class="state" role="status">${i(t("loading"))}</div>`:e.status==="empty"?`<div class="state">${i(t("noMeters"))}</div>`:e.status==="error"?`<div class="card error" role="alert"><h2>${i(t("errorTitle"))}</h2><p>${i(e.error)}</p><button data-action="retry">${i(t("retry"))}</button></div>`:this._content(),r=this.shadowRoot.activeElement?.id==="actual-total"?this.shadowRoot.activeElement:null,s=r?[r.selectionStart,r.selectionEnd]:null;if(this.shadowRoot.innerHTML=`
      <style>${_t}</style>
      <div class="toolbar">
        ${this._narrow?'<span id="menu-slot"></span>':""}
        <h1>${i(t("title"))}</h1>
      </div>
      <main class="page" aria-busy="${e.dataLoading||e.status==="loading"}">
        ${a?`<div class="banner warn" role="status">${i(t("offline"))}</div>`:""}
        ${n}
      </main>`,this._mountMenu(),r){let c=this.shadowRoot.getElementById("actual-total");c?.focus(),c&&s[0]!=null&&c.setSelectionRange(s[0],s[1])}let l=this.shadowRoot.getElementById("chart-wrap");l&&this._resize&&(this._resize.disconnect(),this._resize.observe(l))}_mountMenu(){let t=this.shadowRoot.getElementById("menu-slot");if(t)if(customElements.get("ha-menu-button")){let e=document.createElement("ha-menu-button");e.hass=this._hass,e.narrow=this._narrow,t.appendChild(e),this._menu=e}else t.innerHTML=`<button class="icon-btn" data-action="menu" aria-label="${i(this._t("menu"))}">${k($.menu)}</button>`}_content(){let t=this._t,e=this._state,a=this._meter,n=!!this._hass?.user?.is_admin,r=e.meters.length>1,s=e.preset==="custom",l=a?.latest_day||R(),c=e.notice?.field?'aria-invalid="true" aria-describedby="range-notice"':"";return`
      <section class="controls" aria-label="${i(t("range"))}">
        ${r?`<label class="meter-pick"><span class="visually-hidden">${i(t("meter"))}</span>
                <select id="meter">${e.meters.map(d=>`<option value="${i(d.entry_id)}" ${d.entry_id===e.entryId?"selected":""}>${i(d.title)}</option>`).join("")}</select></label>`:""}
        <div class="presets" role="group" aria-label="${i(t("range"))}">
          ${ft.map(d=>`<button class="chip" data-action="preset" data-preset="${d}" aria-pressed="${e.preset===d}">${i(t(`presets.${d}`))}</button>`).join("")}
          <button class="chip" data-action="custom" aria-expanded="${!!e.customOpen}" aria-controls="custom-fields" aria-pressed="${s}">${i(t("presets.custom"))}</button>
        </div>
        <div class="custom-fields" id="custom-fields" ${e.customOpen?"":"hidden"}>
          <label class="field">${i(t("from"))}<input id="start" type="date" value="${i(e.draft?.start??e.start)}" min="${i(a?.earliest_allowed||"")}" max="${i(l)}" ${c}></label>
          <label class="field">${i(t("to"))}<input id="end" type="date" value="${i(e.draft?.end??e.end)}" min="${i(a?.earliest_allowed||"")}" max="${i(l)}" ${c}></label>
          <button data-action="apply-range">${i(t("apply"))}</button>
        </div>
      </section>
      ${e.notice?`<div class="banner ${e.notice.kind==="error"?"warn":"info"}" id="range-notice" role="${e.notice.kind==="error"?"alert":"status"}">${i(e.notice.text)}</div>`:""}
      ${this._periodHeader(a,n,r)}
      ${this._dataSection(a,n)}
      ${this._billingOn?ut({t,lang:this._lang,billing:e.billing,error:e.billingError,tab:e.billingTab,admin:n,actualEdit:e.actualEdit}):""}
      ${this._statusLine(a,n)}
      <p class="foot">${i(t("timezoneNote"))} ${i(t(this._billingOn?"costNoteBilling":"costNote"))}</p>`}_periodLabel(){let t=this._state;return t.start?t.start===t.end?v(this._lang,t.start,{weekday:"short",day:"numeric",month:"long",year:"numeric"}):t.start.endsWith("-01")&&t.end===y(P(t.start,1),-1)?v(this._lang,t.start,{month:"long",year:"numeric"}):Z(this._lang,t.start,t.end):""}_periodHeader(t,e,a){let n=this._t,r=this._state,s=this._stepBounds();return`
      <section class="period" aria-label="${i(n("range"))}">
        <div class="period-row">
          <div class="period-title">
            <button class="icon-btn" data-action="step" data-dir="-1" aria-label="${i(n("previousPeriod"))}" ${s.prev?"":"disabled"}>${k($.chevronLeft)}</button>
            <h2 id="period-heading" aria-live="polite">${i(this._periodLabel())}</h2>
            <button class="icon-btn" data-action="step" data-dir="1" aria-label="${i(n("nextPeriod"))}" ${s.next?"":"disabled"}>${k($.chevronRight)}</button>
          </div>
          <div class="period-actions">
            ${e?`<button class="text-btn" data-action="refresh">${k($.refresh)}<span>${i(n("refresh"))}</span></button>`:""}
            <button class="text-btn" data-action="csv" ${r.data?"":"disabled"}>${k($.download)}<span>${i(n("exportCsv"))}</span></button>
          </div>
        </div>
        ${t?`<p class="meter-name">${a?"":`${i(t.title)} \xB7 `}${i(n("latestMeasurement"))} ${t.latest_reading?i(j(this._lang,t.latest_reading)):"\u2014"} (${i(n("delayedTitle").toLowerCase())})</p>`:""}
      </section>`}_statusLine(t,e){let a=this._t;if(!t)return"";let n=t.backfill||{},r=t.job,s="";if(r){let l=r.kind==="range"?"rangeRunning":"backfillRunning";s=`<div class="progress"><span>${i(a(l,{done:r.done+1>r.total?r.total:r.done+1,total:r.total}))}</span>
        <progress max="${r.total}" value="${r.done}" aria-label="${i(a("backfill"))}"></progress></div>`}else n.state==="error"?s=`<div class="progress warn">${i(a("backfillError",{error:n.error||""}))}
        ${e?`<button class="text-btn" data-action="backfill">${i(a("backfillRetry"))}</button>`:""}</div>`:n.state==="complete"&&(s=`<div class="progress ok">${k($.check)}<span>${i(a("backfillComplete"))}</span></div>`);return`
      <section class="status" aria-label="${i(a("delayedTitle"))}">
        <div class="delayed">${k($.clock)}
          <p><strong>${i(a("delayedTitle"))}</strong> \u2014 ${i(a("delayedText"))}</p>
        </div>
        <dl class="facts">
          <div><dt>${i(a("latestMeasurement"))}</dt><dd>${t.latest_reading?i(j(this._lang,t.latest_reading)):"\u2014"}</dd></div>
          <div><dt>${i(a("lastRefresh"))}</dt><dd>${t.last_success?i(j(this._lang,t.last_success)):i(a("never"))}</dd></div>
        </dl>
        ${s}
        <div class="actions">
          ${e?`<button class="text-btn" data-action="refresh-range">${k($.history)}<span>${i(a("refreshRange"))}</span></button>`:`<span class="muted">${i(a("adminOnly"))}</span>`}
        </div>
      </section>`}_dataSection(t,e){let a=this._t,n=this._state;if(n.error&&!n.data)return`<div class="card error" role="alert"><h2>${i(a("errorTitle"))}</h2><p>${i(n.error)}</p><button data-action="retry">${i(a("retry"))}</button></div>`;if(!n.data)return`<div class="state" role="status">${i(a("loading"))}</div>`;let r=n.data,s=r.summary,l=r.points.some(m=>m.import!=null),c=this._fmt(2,2),d=s.import,p=(s.days||1)>1,h=r.export_status!=="available"?`<span class="quiet">${i(a(r.export_status==="not_provided"?"exportNotProvided":"exportUnknown"))}</span>`:`${c(s.export?.total)} <small>${a("kwh")}</small>`,b=s.peak?`${this._fmt(2,2)(s.peak.power_kw)} <small>${a("kw")}</small><span class="sub">${i(a("at"))} ${i(p?j(this._lang,s.peak.interval_end):C(this._lang,s.peak.interval_end))}</span>`:"\u2014",x=d.complete?`<span class="pill ok">${i(a("complete"))}</span>`:`<span class="pill partial">${i(a("partial"))} \xB7 ${this._fmt(1)(d.coverage)} %</span>`,L=n.error?`<div class="banner warn" role="alert">${i(n.error)} <button data-action="retry">${i(a("retry"))}</button></div>`:"",E=a(r.resolution==="interval"?"chartIntervals":r.resolution==="day"?"chartDays":"chartMonths"),D=l?"":`<div class="state">${i(t?.backfill?.state==="running"||t?.job?a("noDataBackfill"):a("noData"))}</div>`,N=r.points.some(m=>m.export>0),w=l&&this._drillable?a(r.resolution==="day"?"dayHint":"monthHint"):"";return`
      ${L}
      <section class="summary ${n.dataLoading?"loading":""}" aria-live="polite" aria-labelledby="period-heading">
        <div class="total">
          <span class="total-label">${i(a("imported"))}</span>
          <span class="total-value">${c(d.total)} <small>${a("kwh")}</small></span>
          <span class="total-meta">${x}
            <span class="quiet">${i(a("readings",{present:d.present,expected:d.expected}))}${d.flagged?` \xB7 ${i(a("flagged",{n:d.flagged}))}`:""}</span></span>
        </div>
        <dl class="figures">
          <div><dt>${i(a("exported"))}</dt><dd>${h}</dd></div>
          ${p?`<div><dt>${i(a("dailyAverage"))}</dt><dd>${c(s.daily_average)} <small>${a("kwh")}</small><span class="sub">${i(a("dailyAverageHint"))}</span></dd></div>`:""}
          <div><dt>${i(a("peak"))}</dt><dd>${b}</dd></div>
        </dl>
      </section>
      <section class="card chart-card ${n.dataLoading?"loading":""}">
        <div class="chart-head">
          <h2>${i(E)}</h2>
          <div class="chart-tools">
            ${r.resolution==="interval"?`<div role="group" class="seg" aria-label="${i(E)}">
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
        ${D}
        <div id="chart-wrap" class="chart-wrap">
          <div id="chart" class="${this._drillable?"drill":""}" tabindex="0" role="group" aria-roledescription="chart" aria-label="${i(E)}" ${w?'aria-describedby="chart-hint"':""}>${l?this._chartSvg():""}</div>
          <div id="tooltip" class="tooltip" aria-live="polite">${l?this._tooltip():""}</div>
        </div>
        <div class="legend">
          <span><i class="sw import"></i>${i(this._showCost?a("billing.costLegend"):a("imported"))}</span>
          ${N?`<span><i class="sw export"></i>${i(a("exported"))}</span>`:""}
          <span><i class="sw flagged"></i>${i(a("flaggedLegend"))}</span>
          <span><i class="sw missing"></i>${i(a("missing"))}</span>
          ${w?`<span class="hint" id="chart-hint">${i(w)}</span>`:""}
        </div>
        ${n.showTable?this._table():""}
      </section>`}get _costChart(){let t=this._state;return this._billingOn&&!!t.billing&&!!t.data&&(t.data.resolution==="day"||t.data.resolution==="month")}get _showCost(){return this._costChart&&this._state.measure==="eur"}_chartPoints(){let t=this._state.data;return this._showCost?lt(t.points,t.resolution,this._state.billing):t.points}_chartSvg(){let t=this._state.data,e=Math.max(260,this._width),a=this._narrow?200:260,n=t.resolution==="interval"||this._showCost?2:0;return K({points:this._chartPoints(),resolution:t.resolution,mode:this._state.mode,width:e,height:a,active:this._state.active,label:r=>this._pointLabel(r),fmt:this._fmt(n)})}_tooltip(){let t=this._t,e=this._state,a=e.data,n=a?.points?.[e.active];if(!n)return"";if(this._showCost){let p=this._chartPoints()[e.active]?.import,h=e.data.resolution==="month"?A(this._lang,n.start):v(this._lang,n.start,{dateStyle:"full"});return`<strong>${i(h)}</strong> \xB7 ${i(t(e.data.resolution==="month"?"billing.monthCost":"billing.dayCost"))}: ${p==null?i(t("billing.notPriced")):`${this._fmt(2,2)(p)} \u20AC`}`}let r=this._fmt(3),s=a.resolution==="interval"&&e.mode==="power",l=p=>p==null?i(t("missing")):`${r(s?p*4:p)} ${t(s?"kw":"kwh")}`,c=a.resolution==="interval"?`${j(this._lang,n.start)} \u2013 ${C(this._lang,n.end)}`:a.resolution==="month"?A(this._lang,n.start):v(this._lang,n.start,{dateStyle:"full"}),d=a.resolution==="interval"?(n.import_q||[]).map(p=>e.meters.find(h=>h.entry_id===e.entryId)?.qualities?.[p]||p).join(", "):n.expected?`${this._fmt(1)(n.coverage)} % ${t("coverage").toLowerCase()}${n.flagged?`, ${t("flagged",{n:n.flagged})}`:""}`:"";return`<strong>${i(c)}</strong> \xB7 ${i(t("imported"))}: ${l(n.import)}${n.export!==void 0?` \xB7 ${i(t("exported"))}: ${l(n.export)}`:""}${d?` \xB7 ${i(d)}`:""}`}_table(){let t=this._t,e=this._state.data,a=this._fmt(3),n=e.resolution==="interval"?t("time"):e.resolution==="day"?t("date"):t("month"),r=e.export_status==="available",s=e.points.map(l=>{let c=e.resolution==="interval"?j(this._lang,l.end):this._pointLabel(l,!1),d=e.resolution==="interval"?(l.import_q||[]).join(" "):`${this._fmt(1)(l.coverage)} %`;return`<tr><th scope="row">${i(c)}</th><td>${l.import==null?i(t("missing")):a(l.import)}</td>${r?`<td>${l.export==null?i(t("missing")):a(l.export)}</td>`:""}<td>${i(d)}</td></tr>`}).join("");return`<div class="table-wrap"><table><thead><tr><th scope="col">${i(n)}</th><th scope="col">${i(t("imported"))} (${t("kwh")})</th>${r?`<th scope="col">${i(t("exported"))} (${t("kwh")})</th>`:""}<th scope="col">${i(e.resolution==="interval"?t("quality"):t("coverage"))}</th></tr></thead><tbody>${s}</tbody></table></div>`}_renderChartOnly(){let t=this.shadowRoot.getElementById("chart"),e=this.shadowRoot.getElementById("tooltip");!t||!this._state.data||this._state.data.points.some(a=>a.import!=null)&&(t.innerHTML=this._chartSvg(),e&&(e.innerHTML=this._tooltip()))}};customElements.get("mojelektro-plus-panel")||customElements.define("mojelektro-plus-panel",rt);export{rt as MojElektroPanel,H as spanDays};
