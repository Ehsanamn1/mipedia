(()=>{"use strict";
const number=value=>new Intl.NumberFormat("fa-IR").format(value||0);
const size=bytes=>{if(!bytes)return "۰ بایت";const units=["بایت","کیلوبایت","مگابایت","گیگابایت","ترابایت"];let n=bytes,i=0;while(n>=1024&&i<units.length-1){n/=1024;i++}return number(n<10&&i?Number(n.toFixed(1)):Math.round(n))+" "+units[i]};
const icon=name=>window.PLANIcons?window.PLANIcons.svg(name):"";
const statuses=[["new","تازه‌رسیده"],["review","در حال بررسی"],["selected","منتخب"],["ready","آماده انتشار"],["archived","آرشیو"]];
function render(payload){
 const host=document.getElementById("planAnalytics");if(!host)return;
 const assets=Array.isArray(payload&&payload.assets)?payload.assets.filter(a=>!a.builtin):[];
 const spaces=Array.isArray(payload&&payload.spaces)?payload.spaces:[];
 const count=assets.length,images=assets.filter(a=>a.type==="image").length,videos=assets.filter(a=>a.type==="video").length,audios=assets.filter(a=>a.type==="audio").length;
 const totalSize=assets.reduce((sum,a)=>sum+(Number(a.size)||0),0);
 const favorites=assets.filter(a=>a.favorite).length;
 const types=[["تصویر",images],["ویدئو",videos],["صوت",audios]];
 const statusCounts=statuses.map(([key,label])=>({key,label,value:assets.filter(a=>(a.status||"new")===key).length}));
 const maxType=Math.max(1,...types.map(x=>x[1]));
 const card=(label,value,detail,iconName)=>'<article class="plan-kpi-card"><span class="plan-kpi-icon">'+icon(iconName)+'</span><div class="plan-kpi-copy"><span>'+label+'</span><strong>'+value+'</strong><small>'+detail+'</small></div></article>';
 const bars=types.map(item=>'<div class="plan-chart-row"><div class="plan-chart-label"><span>'+item[0]+'</span><b>'+number(item[1])+'</b></div><div class="plan-chart-track"><i class="plan-type-bar" style="width:'+Math.round(item[1]/maxType*100)+'%"></i></div></div>').join("");
 host.innerHTML='<section class="plan-dashboard" aria-labelledby="planDashboardTitle">'+
 '<div class="plan-dashboard-head"><div><p class="plan-dashboard-eyebrow">OVERVIEW · LOCAL LIBRARY</p><h2 id="planDashboardTitle">نمای کلی کتابخانه</h2><p>آمار زنده از فایل‌های شخصی ذخیره‌شده در همین مرورگر</p></div><span class="plan-local-badge">'+icon("chart")+' فقط داده‌های محلی</span></div>'+
 '<div class="plan-kpi-grid">'+
 card("رسانه‌های شخصی",number(count),number(favorites)+" مورد نشان‌شده","folder")+
 card("تصاویر",number(images),"از فایل‌های شخصی","image")+
 card("ویدئوها",number(videos),"از فایل‌های شخصی","video")+
 card("فضاهای کاری",number(spaces.length),"در این مرورگر","chart")+
 '</div><div class="plan-dashboard-charts">'+
 '<section class="plan-chart-panel"><div class="plan-chart-heading"><div><strong>وضعیت تحریریه</strong><small>پیشرفت بازبینی رسانه‌ها</small></div>'+icon("sparkles")+'</div>'+
 (count?statusCounts.map(s=>'<div class="plan-chart-row"><div class="plan-chart-label"><span>'+s.label+'</span><b>'+number(s.value)+'</b></div><div class="plan-chart-track"><i class="plan-status-'+s.key+'" style="width:'+Math.round(s.value/count*100)+'%"></i></div></div>').join(""):'<p class="plan-chart-empty">پس از افزودن رسانه، وضعیت‌های تحریریه اینجا نمایش داده می‌شوند.</p>')+
 '</section><section class="plan-chart-panel"><div class="plan-chart-heading"><div><strong>ترکیب رسانه‌ها</strong><small>بر اساس نوع فایل</small></div>'+icon("chart")+'</div>'+
 (count?bars:'<p class="plan-chart-empty">هنوز فایل شخصی برای تحلیل وجود ندارد.</p>')+
 '<div class="plan-storage-line"><span>حجم فایل‌های شخصی</span><strong>'+size(totalSize)+'</strong></div>'+
 '</section></div></section>';
}
window.PLANDashboard=Object.freeze({render});
})();