/* Moj Elektro Plus panel. Source: frontend/src (MIT). Built with esbuild. */
var ct="Europe/Ljubljana";function n(o){return String(o??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function _(o,t=2,e=0){let a=new Intl.NumberFormat(o==="sl"?"sl-SI":"en-GB",{minimumFractionDigits:e,maximumFractionDigits:t});return i=>i==null||Number.isNaN(i)?"\u2014":a.format(i)}function W(o){return o==="sl"?"sl-SI":"en-GB"}function M(o,t){return t?new Intl.DateTimeFormat(W(o),{timeZone:ct,year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(t)):""}function A(o,t){return new Intl.DateTimeFormat(W(o),{timeZone:ct,hour:"2-digit",minute:"2-digit"}).format(new Date(t))}function v(o,t,e={day:"numeric",month:"short"}){let[a,i,r]=t.split("-").map(Number);return new Intl.DateTimeFormat(W(o),{timeZone:"UTC",...e}).format(new Date(Date.UTC(a,i-1,r)))}function H(o,t){return v(o,t,{month:"short",year:"numeric"})}function K(o,t,e){let a=r=>{let[s,l,d]=r.split("-").map(Number);return new Date(Date.UTC(s,l-1,d))},i=new Intl.DateTimeFormat(W(o),{timeZone:"UTC",day:"numeric",month:"short",year:"numeric"});return typeof i.formatRange=="function"?i.formatRange(a(t),a(e)):`${i.format(a(t))} \u2013 ${i.format(a(e))}`}var St=["supplier_energy","network_energy","network_power","excess_power","contributions","excise","supplier_fee"];function ut(o,t,e){if(!e)return o;if(t==="day"){let a=new Map((e.days||[]).map(i=>[i.date,i.variable_incl_vat]));return o.map(i=>({...i,import:a.get(i.start)??null,export:void 0}))}if(t==="month"){let a=new Map((e.months||[]).map(i=>[i.month,i.total]));return o.map(i=>({...i,import:a.get(i.start.slice(0,7))??null,export:void 0}))}return o}function O(o){let t=_(o,2,2);return e=>e==null?"\u2014":`${t(e)} \u20AC`}function et(o){let t=_(o,5,4);return e=>e==null?"\u2014":`${t(e)} \u20AC/kWh`}function At(o,t,e){return(t||[]).map(a=>a==="dynamic_prices"&&e?.spot_error==="not_in_plan"?o("billing.problems.spot_not_in_plan"):o(`billing.problems.${a}`)).join(" ")}function Rt(o,t,e){let a=e.tariff?.fallback_from,i=e.period;return!a||i?.data_last&&i.data_last<=a?"":o("billing.fallback",{date:v(t,a,{day:"numeric",month:"long",year:"numeric"})})}var ht="/config/integrations/integration/mojelektro_plus";function It(o,t,e,a=!1){let i=e.snapshot||{},r=e.period,s=r?r.missing:i.problems;if(s?.length){let d=a?` <a href="${ht}">${n(o("billing.editPrices"))}</a>`:"";return`<div class="banner info" role="status">${n(o("billing.missingTariffs"))} ${n(At(o,s,e.tariff))}${d}</div>`}let l=Rt(o,t,e);return l?`<div class="banner warn" role="status">${n(l)}</div>`:i.status==="stale_prices"?`<div class="banner warn" role="status">${n(o("billing.stale"))}</div>`:i.status==="error"?`<div class="banner warn" role="alert">${n(o("billing.error"))}</div>`:i.status==="no_data"?`<div class="state">${n(o("billing.noData"))}</div>`:""}var J=(o,t)=>v(o,t,{month:"long",year:"numeric"});function tt(o,t){return`${t>0?"+":""}${_(o,1)(t)} %`}function Nt(o,t){let e=o?.categories||{};return t==="contributions"?e.contributions==null||e.excise==null?null:e.contributions+e.excise:e[t]}function Ht(o,t,e,a,i=""){if(e==null||!(a>0))return"";let r=Math.min(100,Math.max(0,e/a*100)),s=o("billing.ofProjected",{pct:`${_(t,0)(r)} %`});return`<div class="share"><div class="track" role="img" aria-label="${n(s)}"><span style="width:${r.toFixed(1)}%"></span></div><p class="sub"><span aria-hidden="true">${n(s)}</span>${i?`<span>${n(i)}</span>`:""}</p></div>`}function qt(o,t){let{t:e,lang:a}=o,i=O(a),r=t[0].bill,s=St.filter(p=>p!=="excise").map(p=>{let m=p==="excess_power"?`<span class="sub">${n(e(r?.excess_status==="not_charged"?"billing.excessNotCharged":"billing.excessUnavailable"))}</span>`:"",y=t.map(f=>`<td>${n(i(Nt(f.bill,p)))}</td>`).join("");return`<tr${p==="excess_power"?' class="info"':""}><th scope="row">${n(e(`billing.cat.${p}`))}${m}</th>${y}</tr>`}).join(""),l=t.map(p=>p.bill?.vat_rate).find(p=>p!=null),d=(p,m,y)=>`<tr class="${p}"><th scope="row">${n(m)}</th>${t.map(f=>`<td>${n(i(f.bill?.[y]))}</td>`).join("")}</tr>`,c=t.length>1?`<thead><tr><th scope="col"><span class="visually-hidden">${n(e("billing.item"))}</span></th>${t.map(p=>`<th scope="col">${n(p.label)}</th>`).join("")}</tr></thead>`:"";return`<table class="statement">
    <caption class="visually-hidden">${n(e("billing.statement"))}</caption>
    ${c}
    <tbody>${s}
      ${d("sum",e("billing.subtotal"),"subtotal")}
      ${d("",l!=null?e("billing.vat",{pct:_(a,0)(l*100)}):e("billing.vatPlain"),"vat")}
      ${d("sum total-row",e("billing.total"),"total")}
    </tbody></table>`}function mt(o){let t=String(o??"").replace(/[\s\u00a0€]/g,"");if(!t)return null;let e=Math.max(t.lastIndexOf(","),t.lastIndexOf("."));if(e>=0&&t.length-e-1<=2?t=`${t.slice(0,e).replace(/[.,]/g,"")}.${t.slice(e+1)}`:t=t.replace(/[.,]/g,""),!/^\d+(\.\d{1,2})?$/.test(t))return Number.NaN;let a=Number(t);return a<1e5?a:Number.NaN}function gt(o,t){let e=_(o,2,2);return`${t>0?"+":t<0?"\u2212":"\xB1"}${e(Math.abs(t))} \u20AC`}function ft(o,t){if(o==null||t==null)return null;let e=Math.round((o-t)*100)/100;return e>0?"more":e<0?"less":"match"}function Vt(o,t){return o?`<span class="diff ${t}">${n(o)}</span>`:""}function bt(o,t,e,a){if(e==null||a==null)return"";let i=Math.round((e-a)*100)/100;if(i===0)return o("billing.actualMatches");let r=a?` (${tt(t,i/a*100)})`:"";return o("billing.actualDiff",{diff:`${gt(t,i)}${r}`})}function Bt(o,t){let{t:e,lang:a,billing:i,admin:r,actualEdit:s}=o,l=t.first.slice(0,7),d=i.actual_bills?.[l]??null;if(r&&s?.month===l){let c=s.error?' aria-invalid="true"':"";return`<div class="lead actual"><dt><label for="actual-total">${n(e("billing.actualLabel"))}</label></dt>
      <dd class="actual-form">
        <div class="actual-row">
          <span class="amount-field"><input id="actual-total" type="text" inputmode="decimal" autocomplete="off" spellcheck="false"
            value="${n(s.value??"")}" aria-describedby="actual-help"${c}><span aria-hidden="true">\u20AC</span></span>
          <button data-action="actual-save" ${s.saving?"disabled":""}>${n(e("billing.actualSave"))}</button>
          <button class="text-btn" data-action="actual-cancel">${n(e("billing.actualCancel"))}</button>
          ${d!=null?`<button class="text-btn danger" data-action="actual-remove">${n(e("billing.actualRemove"))}</button>`:""}
        </div>
        <span class="sub${s.error?" error":""}" id="actual-help"${s.error?' role="alert"':""}>${n(s.error||e("billing.actualHelp"))}</span>
      </dd></div>`}return d==null?r?`<div class="lead actual"><dt>${n(e("billing.actualBill"))}</dt><dd class="actual-add">
          <button class="text-btn" data-action="actual-edit">${n(e("billing.actualAdd"))}</button>
          <span class="sub">${n(e("billing.actualWhy"))}</span></dd></div>`:"":`<div class="lead actual"><dt>${n(e("billing.actualBill"))}</dt>
    <dd><span class="amount">${n(O(a)(d))}</span><span class="sub">${Vt(bt(e,a,d,t.total),ft(d,t.total))}${r?` <button class="link" data-action="actual-edit">${n(e("billing.actualEdit"))}</button>`:""}</span></dd></div>`}function vt(o){let t=(o.days||[]).filter(e=>e.complete);return!t.length||t.some(e=>e.variable_incl_vat==null)?null:t.reduce((e,a)=>e+a.variable_incl_vat,0)/t.length}function Ot(o,t,e,a){return a.kind==="month"?e.actual_bills?.[a.first.slice(0,7)]!=null?o("billing.calculated"):o("billing.billFor",{month:J(t,a.first)}):a.kind==="month_to_date"?o("billing.soFar",{month:J(t,a.first)}):a.first===a.last?o("billing.costFor",{range:v(t,a.first,{weekday:"long",day:"numeric",month:"long"})}):o("billing.costFor",{range:K(t,a.first,a.last)})}function _t(o){let{t,lang:e,billing:a}=o,i=a?.period;if(!i||i.total==null)return null;let r=a.snapshot||{},s=O(e),l=_(e,1,1),d=i.kind,c=d==="month_to_date"?r.forecast:null,p=[`${l(i.kwh)} ${t("kwh")}`,t("billing.inclVat")];if(i.data_last&&i.data_last<i.last&&p.push(t("billing.through",{date:v(e,i.data_last,{day:"numeric",month:"long"})})),d==="month"){let f=(a.months||[]).find(j=>j.month===Zt(i.first));f?.total&&i.total!=null&&p.push(t("billing.vsPrevious",{pct:tt(e,(i.total/f.total-1)*100)}))}let m=[`<div class="lead main"><dt>${n(Ot(t,e,a,i))}</dt>
      <dd><span class="amount">${n(s(i.total))}</span><span class="sub">${n(p.join(" \xB7 "))}</span></dd></div>`];d==="month"&&m.push(Bt(o,i)),c?.bill?.total!=null&&m.push(`<div class="lead forecast"><dt>${n(t("billing.projectedBill",{month:J(e,i.first)}))}</dt>
      <dd><span class="amount">${n(s(c.bill.total))}</span><span class="sub"><span class="pill partial">${n(t("billing.estimate"))}</span> ${n(t(`billing.methods.${c.method_used||"current_month"}`))}${r.change_vs_previous!=null?` \xB7 ${n(t("billing.vsPrevious",{pct:tt(e,r.change_vs_previous)}))}`:""}</span></dd></div>`);let y=c?t("billing.daysOf",{n:i.days,total:Ut(i.first)}):"";return`<dl class="bill-lead">${m.join("")}</dl>${Ht(t,e,i.total,c?.bill?.total,y)}`}function Ut(o){let[t,e]=o.split("-").map(Number);return new Date(Date.UTC(t,e,0)).getUTCDate()}function Ft(o){let{t,lang:e,billing:a}=o,i=a.period,r=a.snapshot||{},s=i.kind==="month_to_date"?r.forecast:null,l=s?[{label:t("billing.toDate"),bill:i},{label:t("billing.projected"),bill:s.bill}]:[{label:t("billing.total"),bill:i}],d=[];i.fixed_prorated&&d.push(t(i.kind==="month_to_date"?"billing.prorated":"billing.proratedPeriod"));let p=((i.months?.length===1?i.months[0]:null)?.lines||[]).filter(m=>m.category==="network_power");return p.length&&d.push(`${t("billing.powerDetail")} ${p.map(m=>`${t("billing.block")} ${m.key}: ${_(e,2)(m.quantity)} ${m.unit}`).join(" \xB7 ")}`),(i.months?.length||0)>1&&d.push(t("billing.spansMonths",{n:i.months.length})),`<div class="bill-main">
      <h2 id="billing-heading" class="section-title">${n(t("billing.addsUp"))}</h2>
      <div class="table-wrap">${qt(o,l)}</div>
      ${d.map(m=>`<p class="quiet small">${n(m)}</p>`).join("")}
    </div>`}function Zt(o){let[t,e]=o.split("-").map(Number),a=new Date(Date.UTC(t,e-2,1));return`${a.getUTCFullYear()}-${String(a.getUTCMonth()+1).padStart(2,"0")}`}function xt(o){let{t,lang:e,billing:a}=o,i=a.days||[];if(!i.length)return`<p class="quiet">${n(t("billing.noDays"))}</p>`;let r=_(e,2,2),s=_(e,2,2),l=i.map(d=>{let c=d.contributions==null||d.excise==null?null:d.contributions+d.excise,p=d.missing?.length?t("billing.missingPrices"):d.complete?"":t("billing.partialDay",{pct:_(e,0)(d.coverage)});return`<tr><th scope="row">${n(v(e,d.date,{weekday:"short",day:"numeric",month:"short"}))}</th>
        <td>${s(d.kwh)}</td><td class="detail">${r(d.supplier)}</td><td class="detail">${r(d.network_energy)}</td><td class="detail">${r(c)}</td>
        <td><strong>${r(d.variable_incl_vat)}</strong></td><td class="quiet">${n(p)}</td></tr>`}).join("");return`<div class="table-wrap"><table class="costs">
    <caption class="visually-hidden">${n(t("billing.dailyTitle"))}</caption>
    <thead><tr><th scope="col">${n(t("date"))}</th><th scope="col">${n(t("kwh"))}</th>
      <th scope="col" class="detail">${n(t("billing.cat.supplier_energy"))} (\u20AC)</th><th scope="col" class="detail">${n(t("billing.cat.network_energy"))} (\u20AC)</th>
      <th scope="col" class="detail">${n(t("billing.cat.contributions"))} (\u20AC)</th><th scope="col">${n(t("billing.totalInclVat"))} (\u20AC)</th>
      <th scope="col"><span class="visually-hidden">${n(t("billing.note"))}</span></th></tr></thead>
    <tbody>${l}</tbody></table></div>
    <p class="quiet small">${n(t("billing.dailyNote"))}</p>`}function Wt(o){let{t,lang:e,billing:a}=o,i=a.tariff||{},r=a.current_prices||{},s=et(e),l=(c,p)=>`<div><dt>${n(c)}</dt><dd>${p}</dd></div>`,d=[i.supplier,i.package].filter(Boolean).join(" \xB7 ")||"\u2014";return`<dl class="facts tariff">
    ${l(t("billing.supplier"),n(d))}
    ${l(t("billing.tariffType"),n(i.kind?t(`billing.kinds.${i.kind}`):"\u2014"))}
    ${l(t("billing.priceSource"),n(t(`billing.sources.${i.source||"manual"}`))+(i.overrides_active?` <span class="pill partial">${n(t("billing.overrides"))}</span>`:""))}
    ${l(t("billing.network"),n(t("billing.userGroup",{n:i.user_group??0}))+(i.network_reference?`<span class="sub">${n(i.network_reference)}</span>`:""))}
    ${l(t("billing.lastUpdated"),i.last_updated?n(M(e,i.last_updated)):n(t("billing.manualPrices")))}
    ${l(t("billing.currentBlock"),r.block?n(`${r.block} \xB7 ${t(`billing.seasons.${r.season}`)} \xB7 ${t(`billing.dayTypes.${r.day_type}`)}`):"\u2014")}
    ${l(t("billing.currentPrice"),`${n(s(r.total_variable_incl_vat))}<span class="sub">${n(t("billing.currentPriceHint"))}</span>`)}
  </dl>
  ${i.fallback_from?`<div class="banner warn">${n(t("billing.fallback",{date:v(e,i.fallback_from,{day:"numeric",month:"long",year:"numeric"})}))}</div>`:i.stale?`<div class="banner warn">${n(t("billing.stale"))}</div>`:""}`}function Kt(o){let{t,lang:e,billing:a}=o,i=a.period,r=[...a.months||[]].reverse();if(!r.length)return"";let s=O(e),l=_(e,1,1),d=r.map(c=>{let p=c.total!=null&&c.kwh?c.total/c.kwh:null,m=[c.fixed_prorated?t("billing.toDate"):"",c.coverage<100?`${_(e,1)(c.coverage)} %`:"",c.missing?.length?t("billing.missingPrices"):""].filter(Boolean).join(" \xB7 "),y=i?.kind!=="range"&&i?.first?.slice(0,7)===c.month,f=c.actual!=null?`${n(s(c.actual))}${c.total!=null&&!c.fixed_prorated?`<span class="sub diff ${ft(c.actual,c.total)}" title="${n(bt(t,e,c.actual,c.total))}">${n(gt(e,Math.round((c.actual-c.total)*100)/100))}</span>`:""}`:"";return`<tr${y?' aria-current="true"':""}><th scope="row"><button class="link" data-action="billing-month" data-month="${n(c.month)}">${n(H(e,`${c.month}-01`))}</button></th><td>${l(c.kwh)}</td><td>${n(s(c.total))}</td><td class="actual">${f}</td><td>${n(et(e)(p))}</td><td class="quiet">${n(m)}</td></tr>`}).join("");return`<div class="table-wrap"><table class="history">
    <thead><tr><th scope="col">${n(t("month"))}</th><th scope="col">${n(t("kwh"))}</th><th scope="col">${n(t("billing.calculated"))}</th><th scope="col" class="actual-col">${n(t("billing.actualBill"))}</th><th scope="col">${n(t("billing.effectivePrice"))}</th><th scope="col"><span class="visually-hidden">${n(t("billing.note"))}</span></th></tr></thead>
    <tbody>${d}</tbody></table></div>
    <p class="quiet small">${n(t("billing.historyHint"))}</p>`}function pt(o,t,e,a,i){return`<div class="disclosure">
    <button class="disclosure-head" data-action="section" data-section="${o}" aria-expanded="${a}" aria-controls="section-${o}">
      <svg class="ic chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z"/></svg>
      <span class="disclosure-title">${n(t)}</span>
      ${e?`<span class="disclosure-summary">${n(e)}</span>`:""}
    </button>
    <div class="disclosure-body" id="section-${o}" ${a?"":"hidden"}>${i}</div>
  </div>`}function Gt(o,t,e){let a=e.tariff||{},i=e.current_prices?.total_variable_incl_vat;return[a.supplier,i!=null?o("billing.nowPrice",{price:et(t)(i)}):""].filter(Boolean).join(" \xB7 ")}function Yt(o,t,e){let a=[...e.months||[]].reverse().find(i=>!i.fixed_prorated&&i.total!=null);return a?`${H(t,`${a.month}-01`)} ${O(t)(a.total)}`:""}function yt(o){let{t,lang:e,billing:a,error:i,admin:r}=o,s=o.open||{},l=`<h2 id="billing-heading" class="section-title">${n(t("billing.title"))}</h2>`;if(i&&!a)return`<section class="billing" aria-labelledby="billing-heading">${l}<div class="banner warn" role="alert">${n(i)}</div></section>`;if(!a)return`<section class="billing" aria-labelledby="billing-heading">${l}<div class="state" role="status">${n(t("loading"))}</div></section>`;let d=It(t,e,a,r),c=a.period?Ft(o):`<div class="bill-main">${l}${d?"":`<p class="quiet">${n(t("billing.noDays"))}</p>`}</div>`,p=a.months||[];return`<section class="billing" aria-labelledby="billing-heading">
    ${d}
    <div class="bill-grid">
      ${c}
      <div class="bill-side">
        ${pt("prices",t("billing.prices"),Gt(t,e,a),!!s.prices,Wt(o))}
        ${p.length?pt("history",t("billing.pastBills"),Yt(t,e,a),!!s.history,Kt(o)):""}
        <div class="source-note">
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z"/></svg>
          <p>${n(t("billing.disclaimer"))}${r?` <a href="${ht}">${n(t("billing.editPrices"))}</a>`:""}</p>
        </div>
      </div>
    </div>
  </section>`}var b={top:12,right:8,bottom:26,left:48};function wt(o){if(!(o>0))return 1;let t=10**Math.floor(Math.log10(o));for(let e of[1,2,2.5,5,10])if(e*t>=o)return e*t;return 10*t}function G(o){let{points:t,resolution:e,mode:a,width:i,height:r,active:s,label:l,fmt:d,averageLabel:c}=o,p=e==="interval"&&a==="power"?4:1,m=t.some(h=>h.export>0),y=t.map(h=>h.import==null?null:h.import*p),f=t.map(h=>h.export==null?null:h.export*p),j=wt(Math.max(0,...y.filter(h=>h!=null))),D=m?wt(Math.max(0,...f.filter(h=>h!=null))):0,I=Math.max(10,i-b.left-b.right),E=Math.max(10,r-b.top-b.bottom),lt=j+D||1,L=b.top+E*j/lt,B=E/lt,X=Math.max(t.length,1),P=I/X,T=Math.max(1,P*(X>200?1:.72)),z=[];e==="day"&&t.forEach((h,u)=>{let[g,C,S]=String(h.start).slice(0,10).split("-").map(Number),N=new Date(Date.UTC(g,C-1,S)).getUTCDay();(N===0||N===6)&&z.push(`<rect x="${b.left+u*P}" y="${b.top}" width="${P}" height="${E}" class="weekend"/>`)});for(let h of[0,.5,1]){let u=j*h,g=L-u*B;z.push(`<line x1="${b.left}" x2="${i-b.right}" y1="${g}" y2="${g}" class="grid"/>`,`<text x="${b.left-6}" y="${g+4}" class="axis" text-anchor="end">${n(d(u))}</text>`)}if(m){let h=L+D*B;z.push(`<line x1="${b.left}" x2="${i-b.right}" y1="${h}" y2="${h}" class="grid"/>`,`<text x="${b.left-6}" y="${h+4}" class="axis" text-anchor="end">\u2212${n(d(D))}</text>`)}let Et=Math.min(4,T/4),dt=(h,u,g,C,S,N)=>{let w=Math.min(Et,g);return w<1?`<rect x="${h}" y="${u}" width="${T}" height="${g}" class="${S}" data-i="${N}"/>`:`<path d="${C?`M${h},${u+g}V${u+w}Q${h},${u} ${h+w},${u}H${h+T-w}Q${h+T},${u} ${h+T},${u+w}V${u+g}Z`:`M${h},${u}V${u+g-w}Q${h},${u+g} ${h+w},${u+g}H${h+T-w}Q${h+T},${u+g} ${h+T},${u+g-w}V${u}Z`}" class="${S}" data-i="${N}"/>`};if(t.forEach((h,u)=>{let g=b.left+u*P+(P-T)/2,C=[];u===s&&C.push("active");let S=e==="interval"&&h.import_q&&h.import_q.length>0,N=e!=="interval"&&h.present>0&&h.present<h.expected;if(h.future){z.push(`<rect x="${g}" y="${L-2}" width="${T}" height="2" class="future"/>`);return}if(y[u]==null)z.push(`<rect x="${g}" y="${L-3}" width="${T}" height="3" class="missing ${C.join(" ")}" data-i="${u}"/>`);else{let w=Math.max(y[u]*B,y[u]>0?1:0);z.push(dt(g,L-w,w,!0,`bar import ${S?"flagged":""} ${N?"partial":""} ${C.join(" ")}`,u))}if(m&&f[u]!=null){let w=Math.max(f[u]*B,f[u]>0?1:0);z.push(dt(g,L,w,!1,`bar export ${C.join(" ")}`,u))}z.push(`<rect x="${b.left+u*P}" y="${b.top}" width="${P}" height="${E}" class="hit" data-i="${u}"/>`)}),z.push(`<line x1="${b.left}" x2="${i-b.right}" y1="${L}" y2="${L}" class="zero"/>`),c&&e!=="interval"){let h=t.map((u,g)=>({p:u,v:y[g]})).filter(({p:u,v:g})=>g!=null&&!u.future&&!(u.present>0&&u.expected&&u.present<u.expected));if(h.length>1){let u=h.reduce((C,{v:S})=>C+S,0)/h.length,g=L-u*B;z.push(`<line x1="${b.left}" x2="${i-b.right}" y1="${g}" y2="${g}" class="avg"/>`,`<text x="${i-b.right}" y="${g-5}" class="axis avg-label" text-anchor="end">${n(c)} ${n(d(u))}</text>`)}}let Lt=Math.max(1,Math.ceil(X/Math.max(2,Math.floor(I/70))));t.forEach((h,u)=>{if(u%Lt)return;let g=b.left+u*P+P/2;z.push(`<text x="${g}" y="${r-8}" class="axis" text-anchor="middle">${n(l(h))}</text>`)});let Pt=s!=null&&t[s]?' class="has-active"':"";return`<svg viewBox="0 0 ${i} ${r}" width="${i}" height="${r}"${Pt} aria-hidden="true" focusable="false">${z.join("")}</svg>`}var $t=o=>String(o).padStart(2,"0");function it(o){return`${o.getUTCFullYear()}-${$t(o.getUTCMonth()+1)}-${$t(o.getUTCDate())}`}function U(o){let[t,e,a]=o.split("-").map(Number);return new Date(Date.UTC(t,e-1,a))}function x(o,t){let e=U(o);return e.setUTCDate(e.getUTCDate()+t),it(e)}function V(o){return`${o.slice(0,7)}-01`}function R(o,t){let e=U(V(o));return e.setUTCMonth(e.getUTCMonth()+t),it(e)}function nt(o){return/^\d{4}-\d{2}-\d{2}$/.test(o||"")?it(U(o))===o:!1}function q(o=new Date){let t=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Ljubljana",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(o),e=a=>t.find(i=>i.type===a).value;return`${e("year")}-${e("month")}-${e("day")}`}function kt(o,t,e){let a=t||x(e,-1),i=r=>a<r?r:at(a,e);switch(o){case"latest":return{start:a,end:a};case"last7":return{start:x(a,-6),end:a};case"last30":return{start:x(a,-29),end:a};case"thisMonth":{let r=V(e);return{start:r,end:i(r)}}case"prevMonth":return{start:R(e,-1),end:x(V(e),-1)};case"last12":{let r=R(e,-11);return{start:r,end:i(r)}}default:throw new Error(`unknown preset ${o}`)}}function F(o,t){return Math.round((U(t)-U(o))/864e5)+1}function at(o,t){return o<t?o:t}function jt(o,t,e,a,i){if(e.unit==="month"){let l=V(o);if(a<0)return{start:R(l,-e.n),end:x(l,-1)};let d=R(l,e.n);return{start:d,end:at(x(R(d,e.n),-1),i)}}let r=e.n||F(o,t);if(a<0)return{start:x(o,-r),end:x(o,-1)};let s=at(x(t,r),i);return{start:x(s,-(r-1)),end:s}}var $={chevronLeft:"M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",chevronRight:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",refresh:"M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",download:"M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",history:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",menu:"M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z"};function k(o){return`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${o}"/></svg>`}var rt={title:"Moj Elektro",meter:"Meter",range:"Period",from:"From",to:"To",apply:"Apply",presets:{latest:"Latest day",last7:"Last 7 days",last30:"Last 30 days",thisMonth:"This month",prevMonth:"Previous month",last12:"Last 12 months",custom:"Custom"},imported:"Imported",exported:"Exported",exportNotProvided:"Not provided for this meter",exportUnknown:"Not yet known",dailyAverage:"Daily average",dailyAverageHint:"Complete days only",averageLine:"avg",spans:{day:"Day",week:"Week",month:"Month",year:"Year"},periodLength:"Period length",dataThrough:"Data through {date} \xB7 delayed, not live",noExport:"None this period",averagePerDay:"Average per day",averagePerDayHint:"complete days, energy-dependent charges",peakShort:"Peak demand",readingsLabel:"Readings",weekend:"Weekend",averageLegend:"Average of complete days",seeIntervals:"See 15-minute values",openMonth:"Open this month",peak:"Peak 15-min average demand",coverage:"Coverage",partial:"Partial period",complete:"Complete",flagged:"{n} flagged readings",noFlagged:"No quality flags",delayedTitle:"Delayed data",delayedText:"Moj Elektro publishes readings with a delay, usually the next day and sometimes later. 15-minute values are not live.",latestMeasurement:"Latest measurement",lastRefresh:"Last refresh",never:"never",refresh:"Refresh",refreshRange:"Re-download this period",exportCsv:"Export CSV",showTable:"Show table",hideTable:"Hide table",energy:"Energy (kWh)",power:"Average power (kW)",chartIntervals:"15-minute values",chartDays:"Daily totals",chartMonths:"Monthly totals",missing:"Missing",flaggedLegend:"Flagged quality",loading:"Loading\u2026",noMeters:"No meters are set up. Add the Moj Elektro Plus integration under Settings \u2192 Devices & services.",noData:"No readings are stored for this period.",noDataBackfill:"History is still downloading. Data appears as months complete.",errorTitle:"Could not load data",rangeInvalidDate:"Enter both dates.",rangeEndBeforeStart:"The end date is before the start date.",rangeTooLong:"Choose at most {max} days.",rangeTooEarly:"Moj Elektro keeps data only from {date} onwards.",rangeUnavailable:"This period cannot be shown. Choose a shorter or later period.",retry:"Retry",offline:"Home Assistant is offline. Showing the last loaded data.",backfill:"History download",backfillRunning:"Downloading month {done} of {total}",backfillComplete:"History complete",backfillError:"History download stopped: {error}",backfillRetry:"Resume download",rangeRunning:"Re-downloading: {done} of {total}",timezoneNote:"Days and months follow Europe/Ljubljana time.",costNote:"Costs are off. Enable electricity billing in the integration's options to estimate your bill.",costNoteBilling:"Costs are estimates from delayed readings and the configured tariffs; your invoice is authoritative.",billing:{title:"Electricity costs",billFor:"Bill for {month}",soFar:"{month} so far",costFor:"Cost for {range}",periodCost:"Cost for this period",inclVat:"incl. VAT",allCharges:"all charges incl. VAT",statement:"Bill for the selected period",vatPlain:"VAT",proratedPeriod:"Monthly fixed charges are counted for the days of this period only.",spansMonths:"This period spans {n} months; each month is calculated with its own prices and fixed charges.",historyHint:"Select a month to see its bill.",calculated:"Calculated",actualBill:"Your bill",actualAdd:"Add the amount from your bill",actualWhy:"to compare it with the calculation",actualLabel:"Amount on your bill, incl. VAT",actualHelp:"The total to pay, as printed on the bill.",actualSave:"Save",actualCancel:"Cancel",actualRemove:"Remove",actualEdit:"Edit",actualInvalid:"Enter the amount in euros, for example 175.42.",actualDiff:"{diff} vs calculated",actualMatches:"Matches the calculation",projectedBill:"Projected bill for {month}",addsUp:"How the bill adds up",prices:"Prices",pastBills:"Past bills",editPrices:"Change prices in the integration options",nowPrice:"{price} now",daysOf:"{n} of {total} days",ofProjected:"{pct} of the projected bill so far",estimate:"Estimate",vsPrevious:"{pct} vs previous month",monthToDate:"Month to date",through:"data through {date}",consumption:"Consumption",projectedKwh:"projected {kwh} kWh",averageDaily:"Average daily cost",variableOnly:"energy-dependent charges only",effectivePrice:"Effective price",completeDays:"{n} of {total} days complete",missingTariffs:"Some prices are missing, so totals are not shown.",stale:"Automatic prices could not be refreshed for over a week; the last known prices are used.",fallback:"Automatic prices could not be refreshed, so the latest costs are calculated with the last successfully retrieved prices, from {date}.",error:"Costs could not be calculated. Consumption data is unaffected.",noData:"No readings to price yet.",noDays:"No readings in this period.",missingPrices:"missing prices",partialDay:"partial day ({pct} %)",dailyTitle:"Daily costs",dailyNote:"Daily costs include VAT and only energy-dependent charges; monthly fixed charges are in the bill below.",totalInclVat:"Total incl. VAT",note:"Note",item:"Item",projected:"Projected",subtotal:"Subtotal excl. VAT",vat:"VAT {pct} %",total:"Total",prorated:"Monthly fixed charges are prorated up to the latest day with data.",powerDetail:"Contracted power:",block:"Block",excessNotCharged:"shown for information only, not charged",excessUnavailable:"cannot be calculated; not included",supplier:"Supplier and package",tariffType:"Tariff type",priceSource:"Price source",overrides:"manual overrides",network:"Network tariff",userGroup:"User group {n}",lastUpdated:"Prices last updated",manualPrices:"entered manually",currentBlock:"Current time block",currentPrice:"Current variable price",currentPriceHint:"incl. VAT, without fixed charges",unit:"Unit",dayCost:"Cost",costLegend:"Energy-dependent cost incl. VAT (\u20AC)",monthCost:"Bill",notPriced:"not priced",toDate:"to date",disclaimer:"Calculated in Home Assistant from your tariff settings. Prices without a source are never guessed.",methods:{current_month:"Average of this month's complete days",rolling_7:"Average of the last 7 complete days",rolling_30:"Average of the last 30 complete days",weekday_profile:"Weekday profile of the last 8 weeks"},kinds:{et:"Single tariff (ET)",vtmt:"Two tariffs (VT/MT)",dynamic:"Dynamic"},sources:{manual:"Entered manually",selectra:"Selectra (automatic)"},seasons:{high:"high season",low:"low season"},dayTypes:{working:"working day",work_free:"work-free day"},cat:{supplier_energy:"Electricity (supplier)",network_energy:"Network energy",network_power:"Network power",excess_power:"Excess power",contributions:"Contributions and excise",excise:"Excise duty",supplier_fee:"Supplier fee"},problems:{supplier_tariff:"Add supplier prices.",dynamic_prices:"Market prices are missing.",spot_not_in_plan:"Market prices for dynamic packages need a paid Selectra plan; the free token does not include them.",network_tariff:"No network tariff for this date.",network_blocks:"No time blocks for this date.",contributions:"Add contributions and excise duty.",vat:"VAT is missing.",contracted_power:"Add your contracted power.",contribution_power:"Add the contribution billing power.",calculation:"The calculation failed."}},time:"Time",date:"Date",month:"Month",value:"Value",quality:"Quality",adminOnly:"Only administrators can refresh data.",started:"Download started",menu:"Menu",kwh:"kWh",kw:"kW",at:"at",previousPeriod:"Previous period",nextPeriod:"Next period",previousDay:"Previous day",nextDay:"Next day",close:"Close",dayHint:"Click a day to see its 15-minute values.",monthHint:"Click a month to open it.",dayCostHint:"Energy-dependent, incl. VAT",readings:"{present} of {expected} readings"},Qt={title:"Moj Elektro",meter:"Merilno mesto",range:"Obdobje",from:"Od",to:"Do",apply:"Uporabi",presets:{latest:"Zadnji dan",last7:"Zadnjih 7 dni",last30:"Zadnjih 30 dni",thisMonth:"Ta mesec",prevMonth:"Prej\u0161nji mesec",last12:"Zadnjih 12 mesecev",custom:"Po meri"},imported:"Prejeta energija",exported:"Oddana energija",exportNotProvided:"Za to merilno mesto ni na voljo",exportUnknown:"\u0160e ni znano",dailyAverage:"Dnevno povpre\u010Dje",dailyAverageHint:"Samo celotni dnevi",averageLine:"povpr.",spans:{day:"Dan",week:"Teden",month:"Mesec",year:"Leto"},periodLength:"Dol\u017Eina obdobja",dataThrough:"Podatki do {date} \xB7 z zamikom, ne v \u017Eivo",noExport:"V tem obdobju ni oddaje",averagePerDay:"Povpre\u010Dno na dan",averagePerDayHint:"celi dnevi, postavke odvisne od porabe",peakShort:"Najve\u010Dja mo\u010D",readingsLabel:"Meritve",weekend:"Vikend",averageLegend:"Povpre\u010Dje celih dni",seeIntervals:"Prika\u017Ei 15-minutne vrednosti",openMonth:"Odpri ta mesec",peak:"Najvi\u0161ja 15-min povpre\u010Dna mo\u010D",coverage:"Pokritost",partial:"Delno obdobje",complete:"Celotno",flagged:"{n} meritev z oznako kakovosti",noFlagged:"Brez oznak kakovosti",delayedTitle:"Podatki z zamikom",delayedText:"Moj Elektro objavlja meritve z zamikom, obi\u010Dajno naslednji dan, v\u010Dasih pozneje. 15-minutne vrednosti niso sprotne.",latestMeasurement:"Zadnja meritev",lastRefresh:"Zadnja osve\u017Eitev",never:"nikoli",refresh:"Osve\u017Ei",refreshRange:"Ponovno prenesi obdobje",exportCsv:"Izvozi CSV",showTable:"Prika\u017Ei tabelo",hideTable:"Skrij tabelo",energy:"Energija (kWh)",power:"Povpre\u010Dna mo\u010D (kW)",chartIntervals:"15-minutne vrednosti",chartDays:"Dnevne vsote",chartMonths:"Mese\u010Dne vsote",missing:"Manjka",flaggedLegend:"Oznaka kakovosti",loading:"Nalaganje\u2026",noMeters:"Ni nastavljenih merilnih mest. Dodajte integracijo Moj Elektro Plus pod Nastavitve \u2192 Naprave in storitve.",noData:"Za to obdobje ni shranjenih meritev.",noDataBackfill:"Zgodovina se \u0161e prena\u0161a. Podatki se prika\u017Eejo, ko so meseci preneseni.",errorTitle:"Podatkov ni bilo mogo\u010De nalo\u017Eiti",rangeInvalidDate:"Vnesite oba datuma.",rangeEndBeforeStart:"Kon\u010Dni datum je pred za\u010Detnim.",rangeTooLong:"Izberite najve\u010D {max} dni.",rangeTooEarly:"Moj Elektro hrani podatke \u0161ele od {date} naprej.",rangeUnavailable:"Tega obdobja ni mogo\u010De prikazati. Izberite kraj\u0161e ali poznej\u0161e obdobje.",retry:"Poskusi znova",offline:"Home Assistant ni povezan. Prikazani so nazadnje nalo\u017Eeni podatki.",backfill:"Prenos zgodovine",backfillRunning:"Prena\u0161am mesec {done} od {total}",backfillComplete:"Zgodovina je prenesena",backfillError:"Prenos zgodovine se je ustavil: {error}",backfillRetry:"Nadaljuj prenos",rangeRunning:"Ponovni prenos: {done} od {total}",timezoneNote:"Dnevi in meseci so po \u010Dasu Europe/Ljubljana.",costNote:"Stro\u0161ki so izklopljeni. Obra\u010Dun elektrike vklopite v mo\u017Enostih integracije, da dobite oceno ra\u010Duna.",costNoteBilling:"Stro\u0161ki so ocena iz zakasnjenih meritev in nastavljenih tarif; merodajen je va\u0161 ra\u010Dun.",billing:{title:"Stro\u0161ki elektrike",billFor:"Ra\u010Dun za {month}",soFar:"{month} do zdaj",costFor:"Stro\u0161ek za {range}",periodCost:"Stro\u0161ek v tem obdobju",inclVat:"z DDV",allCharges:"vse postavke z DDV",statement:"Ra\u010Dun za izbrano obdobje",vatPlain:"DDV",proratedPeriod:"Mese\u010Dne fiksne postavke so upo\u0161tevane samo za dni tega obdobja.",spansMonths:"Obdobje zajema {n} mesecev; vsak mesec je izra\u010Dunan s svojimi cenami in fiksnimi postavkami.",historyHint:"Izberite mesec za prikaz njegovega ra\u010Duna.",calculated:"Izra\u010Dunano",actualBill:"Va\u0161 ra\u010Dun",actualAdd:"Vnesite znesek s svojega ra\u010Duna",actualWhy:"za primerjavo z izra\u010Dunom",actualLabel:"Znesek na ra\u010Dunu z DDV",actualHelp:"Skupni znesek za pla\u010Dilo, kot je na ra\u010Dunu.",actualSave:"Shrani",actualCancel:"Prekli\u010Di",actualRemove:"Odstrani",actualEdit:"Uredi",actualInvalid:"Vnesite znesek v evrih, na primer 175,42.",actualDiff:"{diff} glede na izra\u010Dun",actualMatches:"Se ujema z izra\u010Dunom",projectedBill:"Napoved ra\u010Duna za {month}",addsUp:"Kako je sestavljen ra\u010Dun",prices:"Cene",pastBills:"Pretekli ra\u010Duni",editPrices:"Spremenite cene v mo\u017Enostih integracije",nowPrice:"zdaj {price}",daysOf:"{n} od {total} dni",ofProjected:"{pct} napovedanega ra\u010Duna do zdaj",estimate:"Ocena",vsPrevious:"{pct} glede na prej\u0161nji mesec",monthToDate:"Mesec do zdaj",through:"podatki do {date}",consumption:"Poraba",projectedKwh:"napoved {kwh} kWh",averageDaily:"Povpre\u010Dni dnevni stro\u0161ek",variableOnly:"samo od porabe odvisne postavke",effectivePrice:"Dejanska cena",completeDays:"popolnih dni: {n} od {total}",missingTariffs:"Nekatere cene manjkajo, zato skupni zneski niso prikazani.",stale:"Samodejnih cen ve\u010D kot teden ni bilo mogo\u010De osve\u017Eiti; uporabljajo se zadnje znane cene.",fallback:"Samodejnih cen ni bilo mogo\u010De osve\u017Eiti, zato so zadnji stro\u0161ki izra\u010Dunani z zadnjimi uspe\u0161no pridobljenimi cenami z dne {date}.",error:"Stro\u0161kov ni bilo mogo\u010De izra\u010Dunati. Podatki o porabi so nespremenjeni.",noData:"Ni \u0161e meritev za izra\u010Dun.",noDays:"V tem obdobju ni meritev.",missingPrices:"manjkajo cene",partialDay:"nepopoln dan ({pct} %)",dailyTitle:"Dnevni stro\u0161ki",dailyNote:"Dnevni stro\u0161ki vklju\u010Dujejo DDV in samo od porabe odvisne postavke; mese\u010Dne fiksne postavke so v ra\u010Dunu spodaj.",totalInclVat:"Skupaj z DDV",note:"Opomba",item:"Postavka",projected:"Napoved",subtotal:"Skupaj brez DDV",vat:"DDV {pct} %",total:"Skupaj",prorated:"Mese\u010Dne fiksne postavke so sorazmerno upo\u0161tevane do zadnjega dne s podatki.",powerDetail:"Dogovorjena mo\u010D:",block:"Blok",excessNotCharged:"samo informativno, ne zara\u010Duna se",excessUnavailable:"ni mogo\u010De izra\u010Dunati; ni vklju\u010Deno",supplier:"Dobavitelj in paket",tariffType:"Vrsta tarife",priceSource:"Vir cen",overrides:"ro\u010Dne spremembe",network:"Omre\u017Enina",userGroup:"Uporabni\u0161ka skupina {n}",lastUpdated:"Zadnja posodobitev cen",manualPrices:"vnesene ro\u010Dno",currentBlock:"Trenutni \u010Dasovni blok",currentPrice:"Trenutna spremenljiva cena",currentPriceHint:"z DDV, brez fiksnih postavk",unit:"Enota",dayCost:"Stro\u0161ek",costLegend:"Od porabe odvisni stro\u0161ek z DDV (\u20AC)",monthCost:"Ra\u010Dun",notPriced:"brez cene",toDate:"do zdaj",disclaimer:"Izra\u010Dunano v Home Assistantu iz va\u0161ih nastavitev tarif. Cene brez vira se nikoli ne ugibajo.",methods:{current_month:"Povpre\u010Dje popolnih dni tega meseca",rolling_7:"Povpre\u010Dje zadnjih 7 popolnih dni",rolling_30:"Povpre\u010Dje zadnjih 30 popolnih dni",weekday_profile:"Profil po dnevih v tednu (zadnjih 8 tednov)"},kinds:{et:"Enotna tarifa (ET)",vtmt:"Dve tarifi (VT/MT)",dynamic:"Dinami\u010Dna"},sources:{manual:"Vnesene ro\u010Dno",selectra:"Selectra (samodejno)"},seasons:{high:"vi\u0161ja sezona",low:"ni\u017Eja sezona"},dayTypes:{working:"delovni dan",work_free:"dela prost dan"},cat:{supplier_energy:"Elektri\u010Dna energija (dobavitelj)",network_energy:"Omre\u017Enina za energijo",network_power:"Omre\u017Enina za mo\u010D",excess_power:"Prese\u017Ena mo\u010D",contributions:"Prispevki in tro\u0161arina",excise:"Tro\u0161arina",supplier_fee:"Nadomestilo dobavitelja"},problems:{supplier_tariff:"Dodajte cene dobavitelja.",dynamic_prices:"Manjkajo borzne cene.",spot_not_in_plan:"Borzne cene za dinami\u010Dne pakete zahtevajo pla\u010Dljiv paket Selectra; brezpla\u010Dni \u017Eeton jih ne vklju\u010Duje.",network_tariff:"Za ta datum ni omre\u017Enine.",network_blocks:"Za ta datum ni \u010Dasovnih blokov.",contributions:"Dodajte prispevke in tro\u0161arino.",vat:"Manjka DDV.",contracted_power:"Dodajte dogovorjeno mo\u010D.",contribution_power:"Dodajte obra\u010Dunsko mo\u010D za prispevek.",calculation:"Izra\u010Dun ni uspel."}},time:"\u010Cas",date:"Datum",month:"Mesec",value:"Vrednost",quality:"Kakovost",adminOnly:"Podatke lahko osve\u017Eijo le skrbniki.",started:"Prenos se je za\u010Del",menu:"Meni",kwh:"kWh",kw:"kW",at:"ob",previousPeriod:"Prej\u0161nje obdobje",nextPeriod:"Naslednje obdobje",previousDay:"Prej\u0161nji dan",nextDay:"Naslednji dan",close:"Zapri",dayHint:"Kliknite dan za prikaz 15-minutnih vrednosti.",monthHint:"Kliknite mesec, da ga odprete.",dayCostHint:"Od porabe odvisno, z DDV",readings:"{present} od {expected} meritev"},Xt={en:rt,sl:Qt};function Z(o){return(o?.locale?.language||o?.language||"en").toLowerCase().startsWith("sl")?"sl":"en"}function Y(o){let t=Xt[o]||rt;return(e,a={})=>{let i=e.split(".").reduce((r,s)=>r?.[s],t)??e.split(".").reduce((r,s)=>r?.[s],rt)??e;return String(i).replace(/\{(\w+)\}/g,(r,s)=>String(a[s]??""))}}var Q="mojelektro-plus-day-dialog",Jt="mojelektro_plus",te=`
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
`,ot=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._seq=0,this._mode="energy",this._active=null,this._width=600,this.shadowRoot.innerHTML=`<style>${te}</style><dialog aria-labelledby="title" tabindex="-1"></dialog>`,this._dialog=this.shadowRoot.querySelector("dialog"),this._dialog.addEventListener("close",()=>this._closed()),this._dialog.addEventListener("click",t=>this._onClick(t)),this._dialog.addEventListener("keydown",t=>this._onKey(t)),this._dialog.addEventListener("pointermove",t=>this._onPointer(t))}open({hass:t,meter:e,date:a,narrow:i=!1}){this._hass=t,this._meter=e,this._date=a,this._narrow=i,this._t=Y(Z(t)),this._lang=Z(t),this._data=null,this._cost=void 0,this.isConnected||document.body.appendChild(this),typeof ResizeObserver<"u"&&!this._resize&&(this._resize=new ResizeObserver(r=>{let s=Math.floor(r[0].contentRect.width);s&&Math.abs(s-this._width)>4&&(this._width=s,this._renderChart())})),this._render(),this._dialog.open||(typeof this._dialog.showModal=="function"?this._dialog.showModal():this._dialog.setAttribute("open","")),this._dialog.focus({preventScroll:!0}),this._load()}close(){this._dialog.open&&typeof this._dialog.close=="function"?this._dialog.close():this._closed()}_closed(){this.isConnected&&(this._seq+=1,this._resize?.disconnect(),this._dialog.removeAttribute("open"),this.remove(),this.dispatchEvent(new Event("closed")))}get date(){return this._date}_ws(t,e){return this._hass.callWS({type:`${Jt}/${t}`,entry_id:this._meter.entry_id,...e})}get _bounds(){let t=this._meter?.earliest_allowed||"0000-01-01",e=this._meter?.latest_day||x(q(),-1);return{prev:this._date>t,next:this._date<e}}_step(t){let e=this._bounds;t<0&&!e.prev||t>0&&!e.next||(this._date=x(this._date,t),this._active=null,this._load())}async _load(){let t=++this._seq,e=this._date;this._loading=!0,this._error=null,this._render();let a=this._meter?.billing_enabled?this._ws("billing",{start:e,end:e}).then(i=>{if(!i?.enabled)return;let r=(i.days||[]).find(s=>s.date===e);return r?r.variable_incl_vat:void 0}).catch(()=>{}):Promise.resolve(void 0);try{let i=await this._ws("data",{start:e,end:e,resolution:"auto"});if(t!==this._seq)return;this._data=i,this._active!=null&&this._active>=i.points.length&&(this._active=null)}catch(i){if(t!==this._seq)return;this._error=i?.code==="invalid_format"?this._t("rangeUnavailable"):i?.message||String(i),this._data&&this._data.start!==e&&(this._data=null,this._active=null)}this._cost=await a,t===this._seq&&(this._loading=!1,this._render())}_onClick(t){if(t.target===this._dialog){this.close();return}let e=t.target.closest("[data-action]");if(e){let i=e.dataset.action;i==="close"?this.close():i==="step"?this._step(Number(e.dataset.dir)):i==="retry"?this._load():i==="mode"&&(this._mode=e.dataset.mode,this._render());return}let a=t.target.closest("[data-i]");a&&(this._active=Number(a.dataset.i),this._renderChart())}_onKey(t){if(t.key==="Escape"&&typeof this._dialog.showModal!="function"){t.preventDefault(),this.close();return}if(t.target.id!=="chart")return;let e=this._data?.points?.length||0;if(!e)return;let a=this._active??-1;if(t.key==="ArrowRight")a=Math.min(e-1,a+1);else if(t.key==="ArrowLeft")a=Math.max(0,a<0?e-1:a-1);else if(t.key==="Home")a=0;else if(t.key==="End")a=e-1;else return;t.preventDefault(),this._active=a,this._renderChart()}_onPointer(t){if(t.pointerType==="touch")return;let e=t.target.closest?.("rect.hit");if(!e)return;let a=Number(e.dataset.i);a!==this._active&&(this._active=a,this._renderChart())}_fmt(t=2,e=0){return _(this._lang,t,e)}_hasAny(){return!!this._data?.points?.some(t=>t.import!=null)}_chartSvg(){let t=this._data;return G({points:t.points,resolution:t.resolution,mode:this._mode,width:Math.max(260,this._width),height:this._narrow?180:240,active:this._active,label:e=>t.resolution==="interval"?A(this._lang,e.end):v(this._lang,e.start),fmt:this._fmt(2)})}_tooltip(){let t=this._t,e=this._data,a=e?.points?.[this._active];if(!a)return"";let i=e.resolution==="interval"&&this._mode==="power",r=this._fmt(3),s=d=>d==null?n(t("missing")):`${r(i?d*4:d)} ${t(i?"kw":"kwh")}`,l=(a.import_q||[]).map(d=>this._meter?.qualities?.[d]||d).join(", ");return`<strong>${n(M(this._lang,a.start))} \u2013 ${n(A(this._lang,a.end))}</strong> \xB7 ${n(t("imported"))}: ${s(a.import)}${a.export!==void 0?` \xB7 ${n(t("exported"))}: ${s(a.export)}`:""}${l?` \xB7 ${n(l)}`:""}`}_renderChart(){let t=this.shadowRoot.getElementById("chart"),e=this.shadowRoot.getElementById("tooltip");!t||!this._hasAny()||(t.innerHTML=this._chartSvg(),e&&(e.innerHTML=this._tooltip()))}_body(){let t=this._t,e=this._data;if(this._error&&!e)return`<div class="banner" role="alert">${n(this._error)} <button class="text-btn" data-action="retry">${n(t("retry"))}</button></div>`;if(!e)return`<div class="state" role="status">${n(t("loading"))}</div>`;let a=this._fmt(2,2),i=e.summary,r=i.import,s=this._hasAny(),l=r.complete?`<span class="pill ok">${n(t("complete"))}</span>`:`<span class="pill partial">${n(t("partial"))} \xB7 ${this._fmt(1)(r.coverage)} %</span>`,d=e.export_status==="available"?`<div><dt>${n(t("exported"))}</dt><dd>${a(i.export?.total)} <small>${t("kwh")}</small></dd></div>`:"",c=i.peak?`${a(i.peak.power_kw)} <small>${t("kw")}</small><span class="sub">${n(t("at"))} ${n(A(this._lang,i.peak.interval_end))}</span>`:"\u2014",p=this._cost===void 0?"":`<div><dt>${n(t("billing.dayCost"))}</dt><dd>${this._cost==null?`<span class="sub">${n(t("billing.notPriced"))}</span>`:`${a(this._cost)} \u20AC`}<span class="sub">${n(t("dayCostHint"))}</span></dd></div>`,m=this._loading?"loading":"";return`
      ${this._error?`<div class="banner" role="alert">${n(this._error)}</div>`:""}
      <dl class="figures ${m}" aria-live="polite">
        <div><dt>${n(t("imported"))}</dt><dd>${a(r.total)} <small>${t("kwh")}</small>
          <span class="sub">${l} ${n(t("readings",{present:r.present,expected:r.expected}))}${r.flagged?` \xB7 ${n(t("flagged",{n:r.flagged}))}`:""}</span></dd></div>
        ${d}
        <div><dt>${n(t("peak"))}</dt><dd>${c}</dd></div>
        ${p}
      </dl>
      <div class="chart-head">
        <h3>${n(t("chartIntervals"))}</h3>
        ${e.resolution==="interval"?`<div role="group" class="seg" aria-label="${n(t("chartIntervals"))}">
                <button class="chip" data-action="mode" data-mode="energy" aria-pressed="${this._mode==="energy"}">${n(t("energy"))}</button>
                <button class="chip" data-action="mode" data-mode="power" aria-pressed="${this._mode==="power"}">${n(t("power"))}</button>
              </div>`:""}
      </div>
      ${s?"":`<div class="state">${n(t("noData"))}</div>`}
      <div id="chart-wrap" class="chart-wrap ${m}">
        <div id="chart" tabindex="0" role="group" aria-roledescription="chart" aria-label="${n(t("chartIntervals"))}">${s?this._chartSvg():""}</div>
        <div id="tooltip" class="tooltip" aria-live="polite">${s?this._tooltip():""}</div>
      </div>`}_render(){let t=this._t,e=this._bounds,a=v(this._lang,this._date,{weekday:"long",day:"numeric",month:"long",year:"numeric"}),i=this._focusKey();this._dialog.innerHTML=`
      <div class="inner">
        <div class="head">
          <button class="icon-btn" data-action="step" data-dir="-1" aria-label="${n(t("previousDay"))}" ${e.prev?"":"disabled"}>${k($.chevronLeft)}</button>
          <h2 id="title" aria-live="polite">${n(a)}</h2>
          <button class="icon-btn" data-action="step" data-dir="1" aria-label="${n(t("nextDay"))}" ${e.next?"":"disabled"}>${k($.chevronRight)}</button>
          <button class="icon-btn close" data-action="close" aria-label="${n(t("close"))}">${k($.close)}</button>
        </div>
        ${this._body()}
      </div>`,this._restoreFocus(i);let r=this.shadowRoot.getElementById("chart-wrap");this._resize&&(this._resize.disconnect(),r&&this._resize.observe(r))}_focusKey(){let t;try{t=this.shadowRoot.activeElement}catch{return null}return!t||t===this._dialog?null:t.id?`#${t.id}`:["data-action","data-dir","data-mode"].filter(e=>t.hasAttribute(e)).map(e=>`[${e}="${t.getAttribute(e)}"]`).join("")||null}_restoreFocus(t){if(!t)return;let e=this.shadowRoot.querySelector(t);e&&!e.disabled?e.focus({preventScroll:!0}):this._dialog.focus({preventScroll:!0})}};customElements.get(Q)||customElements.define(Q,ot);var zt=`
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
.toolbar h1 { font-size: 20px; font-weight: 400; margin: 0 0 0 4px; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.toolbar-actions { display: flex; align-items: center; gap: 4px; }
.toolbar .meter-pick select {
  min-width: 0; max-width: 220px; color: inherit; background: transparent;
  border-color: rgba(var(--rgb-text-primary-color, 255, 255, 255), 0.4);
}
.toolbar select option { color: var(--primary-text-color); background: var(--card-background-color, #fff); }

.page { max-width: 1120px; margin: 0 auto; padding: 24px 24px 40px; display: grid; gap: 32px; }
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

/* One segmented control for period length, kWh/\u20AC and energy/power. */
.segmented {
  display: inline-flex; gap: 2px; padding: 3px; border-radius: 22px;
  background: var(--card-background-color, #fff); border: 1px solid var(--me-line);
}
.segmented button {
  min-height: 36px; padding: 0 14px; border: 0; border-radius: 18px;
  background: transparent; color: var(--primary-text-color); font-weight: 500;
}
.segmented button:not(:disabled):hover { background: var(--me-hover); }
.segmented button[aria-pressed="true"] { background: var(--me-press); color: var(--primary-color); }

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
.period { display: grid; gap: 12px; }
.period-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; }
.period-title { display: flex; align-items: center; gap: 4px; min-width: 0; margin-left: -10px; }
.period-name { min-width: 0; padding: 0 4px; }
.period h2 { font-size: 26px; font-weight: 400; line-height: 1.2; margin: 0; text-wrap: balance; }
.icon-btn.nav { width: 44px; min-height: 44px; }
.meter-name { margin: 2px 0 0; color: var(--me-quiet); font-size: 13px; }

/* Hero: the answer first (the cost, or the energy without prices), the other figures beside it. */
.hero {
  display: grid; grid-template-columns: minmax(0, 3fr) minmax(260px, 2fr); gap: 28px 40px; align-items: center;
  background: var(--card-background-color, #fff); border: 1px solid var(--me-line);
  border-radius: calc(var(--me-radius) + 4px); padding: 28px 32px;
  box-shadow: var(--ha-card-box-shadow, none);
}
.hero-lead { display: grid; gap: 20px; min-width: 0; }
.hero .bill-lead { margin: 0; display: flex; flex-wrap: wrap; align-items: flex-end; gap: 20px 48px; }
.hero .bill-lead div { display: grid; gap: 4px; align-content: start; }
.hero .bill-lead dt { font-size: 13px; color: var(--me-quiet); }
.hero .bill-lead dd { margin: 0; display: grid; gap: 6px; font-size: 14px; }
.hero .bill-lead .amount { font-size: 34px; line-height: 1.1; font-variant-numeric: tabular-nums; }
.hero .bill-lead .main .amount { font-size: 52px; line-height: 1.05; }
.hero .bill-lead .sub { font-size: 13px; margin: 0; }
.hero .figures dd small { font-size: 13px; }
.total { display: grid; gap: 6px; }
.total-label, .figures dt { font-size: 13px; color: var(--me-quiet); }
.total-value { font-size: 52px; line-height: 1.1; font-weight: 400; font-variant-numeric: tabular-nums; }
.total-value small, .figures small { font-size: 0.5em; color: var(--me-quiet); font-weight: 400; }
.total-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; font-size: 13px; }
.pill { display: inline-block; padding: 2px 10px; border-radius: 10px; font-size: 12px; font-weight: 500; }
.pill.ok { color: var(--me-ok); background: rgba(var(--rgb-success-color, 67, 160, 71), 0.14); }
.pill.partial { color: var(--primary-text-color); background: rgba(var(--rgb-warning-color, 255, 166, 0), 0.22); }
.quiet { color: var(--me-quiet); }
.figures {
  margin: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 24px; padding-left: 32px; border-left: 1px solid var(--me-line); align-content: center; align-self: stretch;
}
.figures div { display: grid; gap: 4px; align-content: start; }
.figures dd { margin: 0; font-size: 20px; font-variant-numeric: tabular-nums; }
.figures dd .quiet { font-size: 14px; }
.sub { display: block; font-size: 12px; color: var(--me-quiet); margin-top: 2px; }

/* Sections below the hero: a heading on the page, no box around them. */
.section-title { font-size: 18px; font-weight: 500; margin: 0; }
.chart-section { display: grid; gap: 12px; min-width: 0; }
.chart-section .chart-head { margin-bottom: 0; }
.detail-bar {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px;
  min-height: 48px; padding: 6px 8px 6px 16px; border-radius: 10px; font-size: 14px; font-variant-numeric: tabular-nums;
  background: var(--card-background-color, #fff); border: 1px solid var(--me-line);
}
.detail-bar strong { font-weight: 500; }
svg .weekend { fill: var(--me-hover); }
svg .future { fill: var(--me-line); }
.sw.weekend { background: var(--me-hover); outline: 1px solid var(--me-line); }
.sw.avg { width: 14px; height: 0; border-radius: 0; border-top: 1px dashed var(--primary-text-color); }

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
svg .bar { transition: opacity 0.15s ease-out; }
svg.has-active .bar:not(.active), svg.has-active .missing:not(.active) { opacity: 0.45; }
svg .avg { stroke: var(--primary-text-color); stroke-width: 1; stroke-dasharray: 4 4; opacity: 0.55; }
svg .avg-label {
  fill: var(--primary-text-color); font-weight: 500;
  paint-order: stroke; stroke: var(--card-background-color, #fff); stroke-width: 4px; stroke-linejoin: round;
}
svg .hit { fill: transparent; }
.tooltip { min-height: 22px; font-size: 13px; margin-top: 6px; font-variant-numeric: tabular-nums; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 12px; color: var(--me-quiet); }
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
.billing { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; min-width: 0; padding-top: 28px; border-top: 1px solid var(--me-line); }
.bill-grid { display: grid; grid-template-columns: minmax(0, 3fr) minmax(280px, 2fr); gap: 28px 56px; align-items: start; }
.bill-main { display: grid; gap: 12px; min-width: 0; }
.bill-side { display: grid; gap: 12px; min-width: 0; }
.disclosure { border-radius: var(--me-radius); background: var(--card-background-color, #fff); border: 1px solid var(--me-line); }
.disclosure-head {
  display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 0 16px;
  border: 0; border-radius: var(--me-radius); background: transparent; color: var(--primary-text-color);
  font-weight: 400; text-align: left;
}
.disclosure-head:hover { background: var(--me-hover); }
.disclosure-head .chev { color: var(--me-quiet); transition: transform 0.15s ease-out; }
.disclosure-head[aria-expanded="true"] .chev { transform: rotate(90deg); }
.disclosure-title { flex: 1; font-size: 15px; }
.disclosure-summary { font-size: 13px; color: var(--me-quiet); text-align: right; font-variant-numeric: tabular-nums; }
.disclosure-body { padding: 4px 16px 16px; display: grid; gap: 12px; min-width: 0; }
.disclosure-body[hidden] { display: none; }
.source-note {
  display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: var(--me-radius); font-size: 13px;
  background: rgba(var(--rgb-info-color, 3, 155, 229), 0.08); border: 1px solid rgba(var(--rgb-info-color, 3, 155, 229), 0.3);
}
.source-note .ic { color: var(--info-color, #039be5); }
.source-note p { margin: 0; }
.billing a, .banner a { color: var(--primary-color); }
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
.bill-lead .forecast dd { color: var(--me-quiet); }
.bill-lead .forecast dd .sub { color: var(--me-quiet); }
.share { display: grid; gap: 6px; margin-top: -4px; }
.share .track { height: 6px; border-radius: 3px; background: var(--me-line); overflow: hidden; }
.share .track span { display: block; height: 100%; border-radius: 3px; background: var(--me-import); transition: width 0.3s ease-out; }
.share .sub { margin: 0; display: flex; justify-content: space-between; gap: 12px; font-variant-numeric: tabular-nums; }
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
.statement td:nth-child(3) { color: var(--me-quiet); }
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
  padding: 20px 0 0; border-top: 1px solid var(--me-line); font-size: 13px;
}
.status .foot { flex-basis: 100%; }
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
  .page { gap: 24px; }
  .hero { grid-template-columns: 1fr; gap: 20px; padding: 20px; }
  .figures { padding-left: 0; border-left: 0; padding-top: 16px; border-top: 1px solid var(--me-line); }
  .total-value, .hero .bill-lead .main .amount { font-size: 40px; }
  .hero .bill-lead .amount { font-size: 28px; }
  .bill-grid { grid-template-columns: minmax(0, 1fr); }
  .period h2 { font-size: 22px; }
  .spans { width: 100%; overflow-x: auto; scrollbar-width: none; }
  .spans button { flex: 1 0 auto; padding: 0 10px; }
  .toolbar .meter-pick select { max-width: 140px; }
  .bill-body { grid-template-columns: minmax(0, 1fr); }
  .bill-lead { gap: 16px 32px; }
  .bill-lead dd { font-size: 32px; }
  .bill-title { font-size: 18px; }
  .billing .seg { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin: 0 -14px; padding: 2px 14px; }
  .billing .seg .chip { flex: none; }
  .billing .costs .detail { display: none; }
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
@media (prefers-reduced-motion: reduce) { .loading, svg .bar, .share span { transition: none; } }
`;var Dt="mojelektro_plus",Ct="mojelektro_plus.selected_meter",Tt=3e3,ee=40,ae={latest:{unit:"day",n:1},last7:{unit:"day",n:7},last30:{unit:"day",n:30},thisMonth:{unit:"month",n:1},prevMonth:{unit:"month",n:1},last12:{unit:"month",n:12}},ie=[{id:"day",preset:"latest"},{id:"week",preset:"last7"},{id:"month",preset:"thisMonth"},{id:"year",preset:"last12"}],ne={latest:"day",last7:"week",thisMonth:"month",prevMonth:"month",last12:"year"},re=new Set(["unknown_command","not_found"]),Mt=800;function oe(){try{return window.localStorage.getItem(Ct)}catch{return null}}function se(o){try{window.localStorage.setItem(Ct,o)}catch{}}var st=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._state={status:"loading",meters:[],entryId:null,preset:"thisMonth",start:null,end:null,data:null,dataLoading:!1,error:null,mode:"energy",showTable:!1,active:null,notice:null,draft:null,billing:null,billingError:null,span:"month",open:{},actualEdit:null,measure:"kwh"},this._seq=0,this._startRetries=0,this._width=640,this._onClick=this._onClick.bind(this),this._onChange=this._onChange.bind(this),this._onKey=this._onKey.bind(this),this._onPointer=this._onPointer.bind(this),this._onInput=this._onInput.bind(this),this.shadowRoot.addEventListener("click",this._onClick),this.shadowRoot.addEventListener("input",this._onInput),this.shadowRoot.addEventListener("change",this._onChange),this.shadowRoot.addEventListener("keydown",this._onKey),this.shadowRoot.addEventListener("pointermove",this._onPointer)}set hass(t){let e=!this._hass,a=this._hass?.connected!==!1,i=this._lang;if(this._hass=t,this._lang=Z(t),this._t=Y(this._lang),e){this._init();return}(i!==this._lang||a!==(t.connected!==!1))&&(this._render(),!a&&t.connected!==!1&&this._reload()),this._menu&&(this._menu.hass=t)}get hass(){return this._hass}set narrow(t){let e=this._narrow!==t;this._narrow=t,e&&this._hass&&this._render()}set panel(t){this._panel=t}set route(t){this._route=t}connectedCallback(){!this._resize&&typeof ResizeObserver<"u"&&(this._resize=new ResizeObserver(t=>{let e=Math.floor(t[0].contentRect.width);e&&Math.abs(e-this._width)>4&&(this._width=e,this._renderChartOnly())})),this._hass&&!this._unsub&&this._initialised&&this._subscribe()}disconnectedCallback(){this._resize?.disconnect(),this._dayDialog?.close(),this._unsubscribe(),clearTimeout(this._debounce),clearTimeout(this._subRetry),clearTimeout(this._loadRetry)}_ws(t,e={}){return this._hass.callWS({type:`${Dt}/${t}`,...e})}async _init(){this._initialised=!0,this._render(),this._subscribe(),await this._loadMeters(!0)}async _subscribe(){if(!(this._unsub||!this._hass?.connection))try{this._unsub=await this._hass.connection.subscribeMessage(t=>this._onServerUpdate(t),{type:`${Dt}/subscribe`})}catch{this._unsub=null,clearTimeout(this._subRetry),this.isConnected&&(this._subRetry=setTimeout(()=>this._subscribe(),Tt))}}_unsubscribe(){if(this._unsub){let t=this._unsub;this._unsub=null,Promise.resolve(t()).catch(()=>{})}}_onServerUpdate(t){if(!t||t.entry_id!==this._state.entryId){this._loadMeters(!1);return}clearTimeout(this._debounce),this._debounce=setTimeout(()=>this._reload(),800)}async _reload(){await this._loadMeters(!1),this._state.start&&await this._loadData()}async _loadMeters(t){try{let e=await this._ws("meters");this._startRetries=0;let a=e.meters||[],i=this._state;if(i.meters=a,!a.length){i.status="empty",this._render();return}if(!a.some(r=>r.entry_id===i.entryId)){let r=oe();i.entryId=a.some(s=>s.entry_id===r)?r:a[0].entry_id}if(i.status="ready",t){this._applyPreset(this._defaultPreset());return}this._render()}catch(e){if(re.has(e?.code)&&this._startRetries<ee){this._startRetries+=1,clearTimeout(this._loadRetry),this._loadRetry=setTimeout(()=>this._loadMeters(t),Tt);return}this._state.status="error",this._state.error=e?.message||String(e),this._render()}}get _meter(){return this._state.meters.find(t=>t.entry_id===this._state.entryId)||null}_defaultPreset(){let t=this._meter?.latest_day;return t&&t<V(q())?"prevMonth":"thisMonth"}_applyPreset(t){let e=this._state,a=kt(t,this._meter?.latest_day,q());e.preset=t,e.span=ne[t]||"custom",e.start=a.start,e.end=a.end,e.unit=ae[t],e.customOpen=!1,e.active=null,e.notice=null,e.draft=null,this._loadData()}_showMonth(t){let e=this._state,[a,i]=t.split("-").map(Number),r=new Date(Date.UTC(a,i,0)).getUTCDate(),{last:s}=this._stepBounds(),l=`${t}-${String(r).padStart(2,"0")}`;s&&l>s&&(l=s),e.preset="custom",e.start=`${t}-01`,e.end=l,e.unit={unit:"month",n:1},e.span="month",e.customOpen=!1,e.active=null,e.notice=null,e.draft=null,this._loadData()}_stepBounds(){let t=this._state;if(!t.start)return{prev:!1,next:!1};let e=this._meter,a=e?.latest_day||x(q(),-1),i=e?.earliest_allowed||"0000-01-01";return{prev:t.start>i,next:t.end<a,first:i,last:a}}_step(t){let e=this._state,a=this._stepBounds();if(t<0&&!a.prev||t>0&&!a.next)return;let i=e.unit||{unit:"day",n:F(e.start,e.end)},r=jt(e.start,e.end,i,t,a.last);e.start=r.start,e.end=r.end,e.unit=i,e.preset="custom",e.active=null,e.notice=null,e.draft=null,this._loadData()}_errorText(t){return t?.code==="invalid_format"?this._t("rangeUnavailable"):t?.message||String(t)}async _loadData(){let t=this._state;if(!t.entryId||!t.start)return;t.actualEdit&&t.actualEdit.month!==t.start.slice(0,7)&&(t.actualEdit=null);let e=++this._seq;t.dataLoading=!0,t.error=null,this._render();try{let a=await this._ws("data",{entry_id:t.entryId,start:t.start,end:t.end,resolution:"auto"});if(e!==this._seq)return;t.data=a,t.dataLoading=!1,this._loadBilling(e),t.active!=null&&t.active>=a.points.length&&(t.active=null)}catch(a){if(e!==this._seq)return;t.dataLoading=!1,t.error=this._errorText(a),t.data&&(t.data.start!==t.start||t.data.end!==t.end)&&(t.data=null,t.active=null)}this._render()}get _billingOn(){return!!this._meter?.billing_enabled}async _loadBilling(t){let e=this._state;if(!this._billingOn){e.billing=null,e.billingError=null,e.measure="kwh";return}try{let a=await this._ws("billing",{entry_id:e.entryId,start:e.start,end:e.end});if(t!==this._seq)return;e.billing=a.enabled?a:null,e.billingError=null}catch(a){if(t!==this._seq)return;e.billingError=this._errorText(a)}this._render()}_onClick(t){let e=this._state,a=t.target.closest("[data-action]");if(!a){let r=t.target.closest("[data-i]");if(!r)return;this._drill(Number(r.dataset.i));return}let i=a.dataset.action;if(i==="preset"){let r=a.dataset.preset;this._applyPreset(r==="thisMonth"?this._defaultPreset():r)}else if(i==="step")this._step(Number(a.dataset.dir));else if(i==="custom")e.customOpen=!e.customOpen,this._render(),e.customOpen&&this.shadowRoot.getElementById("start")?.focus();else if(i==="apply-range")this._applyCustom();else if(i==="retry")e.status==="error"?this._init():this._loadData();else if(i==="refresh")this._refresh(!1);else if(i==="refresh-range")this._refresh(!0);else if(i==="backfill")this._backfill();else if(i==="csv")this._csv();else if(i==="mode")e.mode=a.dataset.mode,this._render();else if(i==="measure")e.measure=a.dataset.measure,this._render();else if(i==="section"){let r=a.dataset.section;e.open={...e.open,[r]:!e.open[r]},this._render(),this.shadowRoot.querySelector(`[data-action="section"][data-section="${r}"]`)?.focus()}else if(i==="drill")e.active!=null&&this._drill(e.active);else if(i==="billing-month")this._showMonth(a.dataset.month);else if(i==="actual-edit"){let r=e.billing?.period?.first?.slice(0,7),s=e.billing?.actual_bills?.[r];e.actualEdit={month:r,value:s!=null?_(this._lang,2,2)(s):""},this._render();let l=this.shadowRoot.getElementById("actual-total");l?.focus(),l?.select()}else i==="actual-cancel"?this._closeActual():i==="actual-save"?this._saveActual(!1):i==="actual-remove"?this._saveActual(!0):i==="table"?(e.showTable=!e.showTable,this._render()):i==="menu"&&this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}_onInput(t){let e=this._state.actualEdit;t.target.id==="actual-total"&&e&&(e.value=t.target.value)}_closeActual(){this._state.actualEdit=null,this._render(),this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus()}async _saveActual(t){let e=this._state,a=e.actualEdit;if(!a||a.saving)return;let i=t?null:mt(a.value);if(!t&&(i==null||Number.isNaN(i))){a.error=this._t("billing.actualInvalid"),this._render(),this.shadowRoot.getElementById("actual-total")?.focus();return}a.saving=!0,a.error=null,this._render();try{let r=await this._ws("actual_bill",{entry_id:e.entryId,month:a.month,total:i});if(e.billing){let s={...e.billing.actual_bills||{}};r.total==null?delete s[a.month]:s[a.month]=r.total,e.billing={...e.billing,actual_bills:s,months:(e.billing.months||[]).map(l=>l.month===a.month?{...l,actual:r.total}:l)}}e.actualEdit=null,this._render(),this.shadowRoot.querySelector('[data-action="actual-edit"]')?.focus()}catch(r){if(e.actualEdit!==a)return;a.saving=!1,a.error=this._errorText(r),this._render(),this.shadowRoot.getElementById("actual-total")?.focus()}}_onChange(t){t.target.id==="meter"&&(this._state.entryId=t.target.value,se(t.target.value),this._state.data=null,this._state.billing=null,this._dayDialog?.close(),this._applyPreset(this._state.preset==="custom"?this._defaultPreset():this._state.preset))}_chartKey(t,e,a){let i=e??-1;if(t==="ArrowRight")return Math.min(a-1,i+1);if(t==="ArrowLeft")return Math.max(0,i<0?a-1:i-1);if(t==="Home")return 0;if(t==="End")return a-1}_onKey(t){let e=this._state;if(t.target.id==="chart"){let a=e.data?.points?.length||0;if(!a)return;if((t.key==="Enter"||t.key===" ")&&e.active!=null&&this._drillable){t.preventDefault(),this._drill(e.active);return}let i=this._chartKey(t.key,e.active,a);if(i===void 0)return;t.preventDefault(),e.active=i,this._renderChartOnly()}else(t.target.id==="start"||t.target.id==="end")&&t.key==="Enter"?this._applyCustom():t.target.id==="actual-total"&&(t.key==="Enter"||t.key==="Escape")&&(t.preventDefault(),t.key==="Enter"?this._saveActual(!1):this._closeActual())}_onPointer(t){if(t.pointerType==="touch")return;let e=t.target.closest?.("rect.hit");if(!e)return;let a=Number(e.dataset.i);a!==this._state.active&&(this._state.active=a,this._renderChartOnly())}get _drillable(){let t=this._state.data?.resolution;return t==="day"||t==="month"}_drill(t){let e=this._state,a=e.data?.points?.[t];a&&(e.data.resolution==="day"?this._openDay(a.start):e.data.resolution==="month"?this._showMonth(a.start.slice(0,7)):(e.active=t,this._renderChartOnly()))}_openDay(t){this._dayDialog?.close();let e=document.createElement(Q);e.addEventListener("closed",()=>{this._dayDialog===e&&(this._dayDialog=null),this.shadowRoot.getElementById("chart")?.focus({preventScroll:!0})}),this._dayDialog=e,e.open({hass:this._hass,meter:this._meter,date:t,narrow:this._narrow})}_applyCustom(){let t=this.shadowRoot,e=t.getElementById("start")?.value,a=t.getElementById("end")?.value,i=this._state,r=this._rangeProblem(e,a);if(r){i.draft={start:e,end:a},i.customOpen=!0,i.notice={kind:"error",text:r,field:!0},this._render(),this.shadowRoot.getElementById(r===this._t("rangeEndBeforeStart")?"end":"start")?.focus();return}i.preset="custom",i.span="custom",i.start=e,i.end=a,i.unit={unit:"day",n:F(e,a)},i.notice=null,i.draft=null,i.active=null,this._loadData()}_rangeProblem(t,e){let a=this._t;if(!nt(t)||!nt(e))return a("rangeInvalidDate");if(e<t)return a("rangeEndBeforeStart");if(F(t,e)>Mt)return a("rangeTooLong",{max:Mt});let i=this._meter?.earliest_allowed;return i&&e<i?a("rangeTooEarly",{date:v(this._lang,i,{dateStyle:"medium"})}):null}async _refresh(t){let e=this._state;try{let a={entry_id:e.entryId};t&&Object.assign(a,{start:e.start,end:e.end}),await this._ws("refresh",a),e.notice={kind:"info",text:this._t("started")}}catch(a){e.notice={kind:"error",text:this._errorText(a)}}this._render(),this._reload()}async _backfill(){try{await this._ws("backfill",{entry_id:this._state.entryId})}catch(t){this._state.notice={kind:"error",text:this._errorText(t)}}this._reload()}async _csv(){let t=this._state;try{let e=t.data?.resolution||"auto",a=await this._ws("csv",{entry_id:t.entryId,start:t.start,end:t.end,resolution:e}),i=new Blob([a.csv],{type:"text/csv;charset=utf-8"}),r=URL.createObjectURL(i),s=document.createElement("a");s.href=r,s.download=a.filename,this.shadowRoot.appendChild(s),s.click(),s.remove(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}catch(e){t.notice={kind:"error",text:this._errorText(e)},this._render()}}_fmt(t=2,e=0){return _(this._lang,t,e)}_pointLabel(t,e=!0){let a=this._state.data?.resolution;return a==="interval"?A(this._lang,t.end):a==="month"?H(this._lang,t.start):e?v(this._lang,t.start):v(this._lang,t.start,{dateStyle:"medium"})}_render(){let t=this._t,e=this._state,a=this._hass?.connected===!1,i=e.status==="loading"?`<div class="state" role="status">${n(t("loading"))}</div>`:e.status==="empty"?`<div class="state">${n(t("noMeters"))}</div>`:e.status==="error"?`<div class="card error" role="alert"><h2>${n(t("errorTitle"))}</h2><p>${n(e.error)}</p><button data-action="retry">${n(t("retry"))}</button></div>`:this._content(),r=this.shadowRoot.activeElement?.id==="actual-total"?this.shadowRoot.activeElement:null,s=r?[r.selectionStart,r.selectionEnd]:null;if(this.shadowRoot.innerHTML=`
      <style>${zt}</style>
      <div class="toolbar">
        ${this._narrow?'<span id="menu-slot"></span>':""}
        <h1>${n(t("title"))}</h1>
        ${e.status==="ready"?this._toolbarActions():""}
      </div>
      <main class="page" aria-busy="${e.dataLoading||e.status==="loading"}">
        ${a?`<div class="banner warn" role="status">${n(t("offline"))}</div>`:""}
        ${i}
      </main>`,this._mountMenu(),r){let d=this.shadowRoot.getElementById("actual-total");d?.focus(),d&&s[0]!=null&&d.setSelectionRange(s[0],s[1])}let l=this.shadowRoot.getElementById("chart-wrap");l&&this._resize&&(this._resize.disconnect(),this._resize.observe(l))}_toolbarActions(){let t=this._t,e=this._state,a=!!this._hass?.user?.is_admin;return`<div class="toolbar-actions">
        ${e.meters.length>1?`<label class="meter-pick"><span class="visually-hidden">${n(t("meter"))}</span>
            <select id="meter">${e.meters.map(r=>`<option value="${n(r.entry_id)}" ${r.entry_id===e.entryId?"selected":""}>${n(r.title)}</option>`).join("")}</select></label>`:""}
        ${a?`<button class="icon-btn" data-action="refresh" aria-label="${n(t("refresh"))}" title="${n(t("refresh"))}">${k($.refresh)}</button>`:""}
        <button class="icon-btn" data-action="csv" aria-label="${n(t("exportCsv"))}" title="${n(t("exportCsv"))}" ${e.data?"":"disabled"}>${k($.download)}</button>
      </div>`}_mountMenu(){let t=this.shadowRoot.getElementById("menu-slot");if(t)if(customElements.get("ha-menu-button")){let e=document.createElement("ha-menu-button");e.hass=this._hass,e.narrow=this._narrow,t.appendChild(e),this._menu=e}else t.innerHTML=`<button class="icon-btn" data-action="menu" aria-label="${n(this._t("menu"))}">${k($.menu)}</button>`}_content(){let t=this._t,e=this._state,a=this._meter,i=!!this._hass?.user?.is_admin;return`
      ${this._periodHeader(a)}
      ${e.notice?`<div class="banner ${e.notice.kind==="error"?"warn":"info"}" id="range-notice" role="${e.notice.kind==="error"?"alert":"status"}">${n(e.notice.text)}</div>`:""}
      ${this._dataSection(a,i)}
      ${this._billingOn?yt({t,lang:this._lang,billing:e.billing,error:e.billingError,open:e.open,admin:i,actualEdit:e.actualEdit}):""}
      ${this._statusLine(a,i)}`}_periodLabel(){let t=this._state;return t.start?t.start===t.end?v(this._lang,t.start,{weekday:"short",day:"numeric",month:"long",year:"numeric"}):t.start.endsWith("-01")&&t.end===x(R(t.start,1),-1)?v(this._lang,t.start,{month:"long",year:"numeric"}):t.span==="month"&&t.start.endsWith("-01")&&t.start.slice(0,7)===t.end.slice(0,7)?v(this._lang,t.start,{month:"long",year:"numeric"}):K(this._lang,t.start,t.end):""}_periodHeader(t){let e=this._t,a=this._state,i=this._stepBounds(),r=t?.latest_day||q(),s=a.notice?.field?'aria-invalid="true" aria-describedby="range-notice"':"",l=a.meters.length<=1&&t?`${t.title} \xB7 `:"",d=t?`<p class="meter-name">${n(l)}${n(e("dataThrough",{date:t.latest_reading?M(this._lang,t.latest_reading):"\u2014"}))}</p>`:"";return`
      <section class="period" aria-label="${n(e("range"))}">
        <div class="period-row">
          <div class="period-title">
            <button class="icon-btn nav" data-action="step" data-dir="-1" aria-label="${n(e("previousPeriod"))}" ${i.prev?"":"disabled"}>${k($.chevronLeft)}</button>
            <div class="period-name">
              <h2 id="period-heading" aria-live="polite">${n(this._periodLabel())}</h2>
              ${d}
            </div>
            <button class="icon-btn nav" data-action="step" data-dir="1" aria-label="${n(e("nextPeriod"))}" ${i.next?"":"disabled"}>${k($.chevronRight)}</button>
          </div>
          <div class="segmented spans" role="group" aria-label="${n(e("periodLength"))}">
            ${ie.map(c=>`<button data-action="preset" data-preset="${c.preset}" aria-pressed="${a.span===c.id}">${n(e(`spans.${c.id}`))}</button>`).join("")}
            <button data-action="custom" aria-expanded="${!!a.customOpen}" aria-controls="custom-fields" aria-pressed="${a.span==="custom"}">${n(e("presets.custom"))}</button>
          </div>
        </div>
        <div class="custom-fields" id="custom-fields" ${a.customOpen?"":"hidden"}>
          <label class="field">${n(e("from"))}<input id="start" type="date" value="${n(a.draft?.start??a.start)}" min="${n(t?.earliest_allowed||"")}" max="${n(r)}" ${s}></label>
          <label class="field">${n(e("to"))}<input id="end" type="date" value="${n(a.draft?.end??a.end)}" min="${n(t?.earliest_allowed||"")}" max="${n(r)}" ${s}></label>
          <button data-action="apply-range">${n(e("apply"))}</button>
        </div>
      </section>`}_statusLine(t,e){let a=this._t;if(!t)return"";let i=t.backfill||{},r=t.job,s=this._state.data?.summary?.import,l="";if(r){let d=r.kind==="range"?"rangeRunning":"backfillRunning";l=`<div class="progress"><span>${n(a(d,{done:r.done+1>r.total?r.total:r.done+1,total:r.total}))}</span>
        <progress max="${r.total}" value="${r.done}" aria-label="${n(a("backfill"))}"></progress></div>`}else i.state==="error"?l=`<div class="progress warn">${n(a("backfillError",{error:i.error||""}))}
        ${e?`<button class="text-btn" data-action="backfill">${n(a("backfillRetry"))}</button>`:""}</div>`:i.state==="complete"&&(l=`<div class="progress ok">${k($.check)}<span>${n(a("backfillComplete"))}</span></div>`);return`
      <footer class="status" aria-label="${n(a("delayedTitle"))}">
        <div class="delayed">${k($.clock)}
          <p><strong>${n(a("delayedTitle"))}</strong> \u2014 ${n(a("delayedText"))}</p>
        </div>
        <dl class="facts">
          <div><dt>${n(a("latestMeasurement"))}</dt><dd>${t.latest_reading?n(M(this._lang,t.latest_reading)):"\u2014"}</dd></div>
          <div><dt>${n(a("lastRefresh"))}</dt><dd>${t.last_success?n(M(this._lang,t.last_success)):n(a("never"))}</dd></div>
          ${s?`<div><dt>${n(a("readingsLabel"))}</dt><dd>${n(a("readings",{present:s.present,expected:s.expected}))}</dd></div>`:""}
        </dl>
        ${l}
        <div class="actions">
          ${e?`<button class="text-btn" data-action="refresh-range">${k($.history)}<span>${n(a("refreshRange"))}</span></button>`:`<span class="muted">${n(a("adminOnly"))}</span>`}
        </div>
        <p class="foot">${n(a("timezoneNote"))} ${n(a(this._billingOn?"costNoteBilling":"costNote"))}</p>
      </footer>`}_hero(t){let e=this._t,a=this._state,i=t.summary,r=i.import,s=this._fmt(2,2),l=this._fmt(1,1),d=(i.days||1)>1,c=this._billingOn&&a.billing?_t({t:e,lang:this._lang,billing:a.billing,admin:!!this._hass?.user?.is_admin,actualEdit:a.actualEdit}):null,p=r.complete?`<span class="pill ok">${n(e("complete"))}</span>`:`<span class="pill partial">${n(e("partial"))} \xB7 ${this._fmt(1)(r.coverage)} %</span>`,m=c||`<div class="total">
          <span class="total-label">${n(e("imported"))}</span>
          <span class="total-value">${s(r.total)} <small>${e("kwh")}</small></span>
          <span class="total-meta">${p}
            <span class="quiet">${n(e("readings",{present:r.present,expected:r.expected}))}${r.flagged?` \xB7 ${n(e("flagged",{n:r.flagged}))}`:""}</span></span>
        </div>`,y=t.export_status!=="available"?`<span class="quiet">${n(e(t.export_status==="not_provided"?"exportNotProvided":"exportUnknown"))}</span>`:i.export?.total?`${s(i.export.total)} <small>${e("kwh")}</small>`:`<span class="quiet">${n(e("noExport"))}</span>`,f=i.peak?`${this._fmt(2,2)(i.peak.power_kw)} <small>${e("kw")}</small><span class="sub">${n(d?M(this._lang,i.peak.interval_end):A(this._lang,i.peak.interval_end))}</span>`:"\u2014",j=(I,E)=>`<div><dt>${n(I)}</dt><dd>${E}</dd></div>`,D=[];if(c){let I=a.billing.period,E=vt(a.billing);d&&D.push(j(e("averagePerDay"),`${E!=null?`${s(E)} \u20AC`:"\u2014"}${i.daily_average!=null?` <small>\xB7 ${l(i.daily_average)} ${e("kwh")}</small>`:""}<span class="sub">${n(e("averagePerDayHint"))}</span>`)),I.effective_price!=null&&D.push(j(e("billing.effectivePrice"),`${this._fmt(4,4)(I.effective_price)} <small>\u20AC/${e("kwh")}</small><span class="sub">${n(e("billing.allCharges"))}</span>`))}else d&&D.push(j(e("dailyAverage"),`${s(i.daily_average)} <small>${e("kwh")}</small><span class="sub">${n(e("dailyAverageHint"))}</span>`));return D.push(j(e("peakShort"),f)),D.push(j(e("exported"),y)),c&&!r.complete&&D.push(j(e("coverage"),p)),`
      <section class="hero ${a.dataLoading?"loading":""}" aria-live="polite" aria-labelledby="period-heading">
        <div class="hero-lead">${m}</div>
        <dl class="figures">${D.join("")}</dl>
      </section>`}_dataSection(t,e){let a=this._t,i=this._state;if(i.error&&!i.data)return`<div class="card error" role="alert"><h2>${n(a("errorTitle"))}</h2><p>${n(i.error)}</p><button data-action="retry">${n(a("retry"))}</button></div>`;if(!i.data)return`<div class="state" role="status">${n(a("loading"))}</div>`;let r=i.data,s=r.points.some(f=>f.import!=null),l=i.error?`<div class="banner warn" role="alert">${n(i.error)} <button data-action="retry">${n(a("retry"))}</button></div>`:"",d=a(r.resolution==="interval"?"chartIntervals":r.resolution==="day"?"chartDays":"chartMonths"),c=s?"":`<div class="state">${n(t?.backfill?.state==="running"||t?.job?a("noDataBackfill"):a("noData"))}</div>`,p=r.points.some(f=>f.export>0),m=r.points.some(f=>r.resolution==="interval"?f.import_q?.length:f.flagged),y=r.points.some(f=>f.import==null);return`
      ${l}
      ${this._hero(r)}
      <section class="chart-section ${i.dataLoading?"loading":""}" aria-labelledby="chart-heading">
        <div class="chart-head">
          <h2 id="chart-heading" class="section-title">${n(d)}</h2>
          <div class="chart-tools">
            ${r.resolution==="interval"?`<div role="group" class="segmented" aria-label="${n(d)}">
                    <button data-action="mode" data-mode="energy" aria-pressed="${i.mode==="energy"}">${n(a("energy"))}</button>
                    <button data-action="mode" data-mode="power" aria-pressed="${i.mode==="power"}">${n(a("power"))}</button>
                  </div>`:""}
            ${this._costChart?`<div role="group" class="segmented" aria-label="${n(a("billing.unit"))}">
                    <button data-action="measure" data-measure="kwh" aria-pressed="${i.measure!=="eur"}">${n(a("kwh"))}</button>
                    <button data-action="measure" data-measure="eur" aria-pressed="${i.measure==="eur"}">\u20AC</button>
                  </div>`:""}
            <button class="chip" data-action="table" aria-expanded="${i.showTable}">${n(i.showTable?a("hideTable"):a("showTable"))}</button>
          </div>
        </div>
        ${c}
        <div id="chart-wrap" class="chart-wrap">
          <div id="chart" class="${this._drillable?"drill":""}" tabindex="0" role="group" aria-roledescription="chart" aria-label="${n(d)}" aria-describedby="tooltip">${s?this._chartSvg():""}</div>
        </div>
        ${s?`<div id="tooltip" class="detail-bar" aria-live="polite">${this._tooltip()}</div>`:""}
        <div class="legend">
          <span><i class="sw import"></i>${n(this._showCost?a("billing.costLegend"):a("imported"))}</span>
          ${p?`<span><i class="sw export"></i>${n(a("exported"))}</span>`:""}
          ${r.resolution==="day"?`<span><i class="sw weekend"></i>${n(a("weekend"))}</span>`:""}
          ${r.resolution!=="interval"&&s?`<span><i class="sw avg"></i>${n(a("averageLegend"))}</span>`:""}
          ${m?`<span><i class="sw flagged"></i>${n(a("flaggedLegend"))}</span>`:""}
          ${y?`<span><i class="sw missing"></i>${n(a("missing"))}</span>`:""}
        </div>
        ${i.showTable?this._showCost&&r.resolution==="day"?xt({t:a,lang:this._lang,billing:i.billing}):this._table():""}
      </section>`}get _costChart(){let t=this._state;return this._billingOn&&!!t.billing&&!!t.data&&(t.data.resolution==="day"||t.data.resolution==="month")}get _showCost(){return this._costChart&&this._state.measure==="eur"}_chartPoints(){let t=this._state.data;return this._showCost?ut(t.points,t.resolution,this._state.billing):t.points}_withFuture(t){let e=this._state;if(e.data.resolution!=="day"||e.span!=="month"||!e.start.endsWith("-01")||!t.length)return t;let i=x(R(e.start,1),-1),r=String(t.at(-1).start).slice(0,10);if(r<e.start||r>=i)return t;let s=[...t];for(let l=x(r,1);l<=i;l=x(l,1))s.push({start:l,import:null,future:!0});return s}_chartSvg(){let t=this._state.data,e=Math.max(260,this._width),a=this._narrow?200:260,i=t.resolution==="interval"||this._showCost?2:0;return G({points:this._withFuture(this._chartPoints()),resolution:t.resolution,mode:this._state.mode,width:e,height:a,active:this._state.active,label:r=>this._pointLabel(r),fmt:this._fmt(i),averageLabel:this._t("averageLine")})}_tooltip(){let t=this._t,e=this._state,a=e.data,i=a?.points?.[e.active];if(!i){let l=a?.points?.some(d=>d.import!=null)&&this._drillable?t(a.resolution==="day"?"dayHint":"monthHint"):"";return l?`<span class="quiet" id="chart-hint">${n(l)}</span>`:""}let r=this._tooltipText(i),s=a.resolution==="day"?`<button class="text-btn" data-action="drill">${n(t("seeIntervals"))}</button>`:a.resolution==="month"?`<button class="text-btn" data-action="drill">${n(t("openMonth"))}</button>`:"";return`<span class="detail-text">${r}</span>${s}`}_tooltipText(t){let e=this._t,a=this._state,i=a.data;if(this._showCost){let p=this._chartPoints()[a.active]?.import,m=a.data.resolution==="month"?H(this._lang,t.start):v(this._lang,t.start,{dateStyle:"full"});return`<strong>${n(m)}</strong> \xB7 ${n(e(a.data.resolution==="month"?"billing.monthCost":"billing.dayCost"))}: ${p==null?n(e("billing.notPriced")):`${this._fmt(2,2)(p)} \u20AC`}`}let r=this._fmt(3),s=i.resolution==="interval"&&a.mode==="power",l=p=>p==null?n(e("missing")):`${r(s?p*4:p)} ${e(s?"kw":"kwh")}`,d=i.resolution==="interval"?`${M(this._lang,t.start)} \u2013 ${A(this._lang,t.end)}`:i.resolution==="month"?H(this._lang,t.start):v(this._lang,t.start,{dateStyle:"full"}),c=i.resolution==="interval"?(t.import_q||[]).map(p=>a.meters.find(m=>m.entry_id===a.entryId)?.qualities?.[p]||p).join(", "):t.expected?`${this._fmt(1)(t.coverage)} % ${e("coverage").toLowerCase()}${t.flagged?`, ${e("flagged",{n:t.flagged})}`:""}`:"";return`<strong>${n(d)}</strong> \xB7 ${n(e("imported"))}: ${l(t.import)}${t.export!==void 0?` \xB7 ${n(e("exported"))}: ${l(t.export)}`:""}${c?` \xB7 ${n(c)}`:""}`}_table(){let t=this._t,e=this._state.data,a=this._fmt(3),i=e.resolution==="interval"?t("time"):e.resolution==="day"?t("date"):t("month"),r=e.export_status==="available",s=e.points.map(l=>{let d=e.resolution==="interval"?M(this._lang,l.end):this._pointLabel(l,!1),c=e.resolution==="interval"?(l.import_q||[]).join(" "):`${this._fmt(1)(l.coverage)} %`;return`<tr><th scope="row">${n(d)}</th><td>${l.import==null?n(t("missing")):a(l.import)}</td>${r?`<td>${l.export==null?n(t("missing")):a(l.export)}</td>`:""}<td>${n(c)}</td></tr>`}).join("");return`<div class="table-wrap"><table><thead><tr><th scope="col">${n(i)}</th><th scope="col">${n(t("imported"))} (${t("kwh")})</th>${r?`<th scope="col">${n(t("exported"))} (${t("kwh")})</th>`:""}<th scope="col">${n(e.resolution==="interval"?t("quality"):t("coverage"))}</th></tr></thead><tbody>${s}</tbody></table></div>`}_renderChartOnly(){let t=this.shadowRoot.getElementById("chart"),e=this.shadowRoot.getElementById("tooltip");!t||!this._state.data||this._state.data.points.some(a=>a.import!=null)&&(t.innerHTML=this._chartSvg(),e&&(e.innerHTML=this._tooltip()))}};customElements.get("mojelektro-plus-panel")||customElements.define("mojelektro-plus-panel",st);export{st as MojElektroPanel,F as spanDays};
