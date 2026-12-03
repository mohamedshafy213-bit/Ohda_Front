import{r as v,B as I,o as G,c as s,d as t,s as N,N as _,l as x,W as D,V as K,t as i,F as A,x as Q,h as c,A as q,a5 as T,S as J,b as n,a9 as ee,H as O}from"./vendor-vue-DdTJLDDZ.js";import{u as te}from"./useOhdaInventoryStore-B34TA4g7.js";import{u as ae,c as re}from"./index-LUTEKl6j.js";import{Q as E}from"./browser-CmXrwCC3.js";import{_ as se}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{bI as W,P as ne,a as oe,E as le,o as ie}from"./vendor-icons-DpmToWd1.js";import"./excelHelper-CQRYFUvR.js";import"./vendor-primevue-C5V6xtHy.js";import"./vendor-utils-Chk7JheW.js";const F=["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"],Z=104,de=106;function ce(H,w={}){const h=String(H||"").trim()||"000000",P=w.height||50,y=w.barWidth||2,r=w.showText!==!1,g=w.quietZone!==!1?10:0,f=w.fontSize||12,p=[Z];let k=Z;for(let d=0;d<h.length;d++){let m=h.charCodeAt(d)-32;(m<0||m>95)&&(m=0),p.push(m),k+=m*(d+1)}const $=k%103;p.push($),p.push(de);let C="";for(const d of p)C+=F[d]||F[0];let R="",u=g,U=!0;for(let d=0;d<C.length;d++){const m=parseInt(C[d],10)*y;U&&(R+=`<rect x="${u}" y="0" width="${m}" height="${P}" fill="#000000"/>`),u+=m,U=!U}const o=u+g,j=r?P+f+6:P;let V="";return r&&(V=`<text x="${o/2}" y="${P+f+2}" font-family="monospace, sans-serif" font-size="${f}" font-weight="600" text-anchor="middle" fill="#111827">${h}</text>`),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o} ${j}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
    <rect width="${o}" height="${j}" fill="#ffffff"/>
    ${R}
    ${V}
  </svg>`}const ue={class:"space-y-6"},be={class:"no-print space-y-6"},pe={class:"flex flex-col md:flex-row md:items-center justify-between gap-4 bg-brand-white dark:bg-white/5 p-6 rounded-2xl border border-brand-gray/10 shadow-sm"},me={class:"text-2xl font-bold text-brand-dark dark:text-white flex items-center gap-3"},xe={class:"flex items-center gap-3"},he=["disabled"],ge={class:"grid grid-cols-1 lg:grid-cols-12 gap-6"},fe={class:"lg:col-span-5 space-y-5"},ve={class:"bg-brand-white dark:bg-white/5 p-5 rounded-2xl border border-brand-gray/10 shadow-sm space-y-4"},we={class:"text-xs font-bold text-brand-dark dark:text-white flex items-center gap-2 border-b border-brand-gray/10 pb-3"},ye={class:"space-y-1.5"},ke={value:null,disabled:""},_e=["value"],Pe={key:0,class:"p-3 bg-brand-soft/60 dark:bg-white/5 rounded-xl border border-brand-accent/20 space-y-1.5 text-xs"},Se={class:"flex items-center justify-between"},Ce={class:"font-bold text-brand-dark dark:text-white"},je={class:"px-2 py-0.5 rounded-md bg-brand-accent/20 text-brand-dark dark:text-brand-accent font-mono font-bold text-[10px]"},ze={class:"flex items-center justify-between text-[11px] text-brand-gray"},Be={class:"font-mono font-semibold text-brand-dark dark:text-white"},Ne={class:"flex items-center justify-between text-[11px] text-brand-gray"},Te={key:0,class:"flex items-center justify-between text-[11px] text-brand-gray"},$e={class:"font-bold text-emerald-600 font-mono"},Re={key:1},Ue={class:"grid grid-cols-2 gap-2"},Ve={class:"bg-brand-white dark:bg-white/5 p-5 rounded-2xl border border-brand-gray/10 shadow-sm space-y-4"},qe={class:"text-xs font-bold text-brand-dark dark:text-white flex items-center gap-2 border-b border-brand-gray/10 pb-3"},Me={class:"space-y-2"},Ie={class:"flex items-center gap-2.5"},Ae=["value"],Qe={class:"block text-[10px] opacity-75 font-normal"},He={class:"text-[10px] font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/10"},Le={key:0,class:"grid grid-cols-2 gap-3 pt-1"},De={class:"flex items-end"},Oe={class:"pt-2 border-t border-brand-gray/10 space-y-2 text-xs"},Ee={class:"grid grid-cols-2 gap-2"},We={class:"flex items-center gap-2 cursor-pointer select-none"},Fe={class:"flex items-center gap-2 cursor-pointer select-none"},Ze={class:"flex items-center gap-2 cursor-pointer select-none"},Xe={class:"flex items-center gap-2 cursor-pointer select-none"},Ye={class:"flex items-center gap-2 cursor-pointer select-none"},Ge={class:"flex items-center gap-2 cursor-pointer select-none"},Ke={class:"lg:col-span-7 space-y-4"},Je={class:"bg-brand-white dark:bg-white/5 p-5 rounded-2xl border border-brand-gray/10 shadow-sm space-y-4"},et={class:"flex items-center justify-between border-b border-brand-gray/10 pb-3"},tt={class:"text-xs font-bold text-brand-dark dark:text-white flex items-center gap-2"},at={class:"text-[11px] text-brand-gray font-mono"},rt={key:0,class:"py-16 text-center text-brand-gray space-y-2"},st={key:1,class:"bg-slate-100 dark:bg-black/30 p-6 rounded-xl border border-brand-gray/15 max-h-[620px] overflow-y-auto"},nt={class:"w-full flex items-center justify-between text-[9px] font-semibold text-slate-500 border-b border-slate-100 pb-1 mb-1"},ot={key:0,class:"truncate"},lt={key:1,class:"font-mono"},it={key:0,class:"font-bold text-[11px] leading-tight line-clamp-2 text-slate-900 mb-1 w-full text-center"},dt={class:"w-full flex items-center justify-center gap-2 my-auto"},ct={key:0,class:"flex-1 flex flex-col items-center justify-center min-w-0"},ut=["innerHTML"],bt={key:1,class:"shrink-0"},pt=["src"],mt={class:"w-full flex items-center justify-between text-[9px] font-mono text-slate-600 border-t border-slate-100 pt-1 mt-1"},xt={key:0,class:"font-bold text-slate-800 truncate"},ht={key:1,class:"text-[8px] text-slate-400"},gt={key:2,class:"font-bold text-emerald-700 font-mono"},ft={key:0,class:"text-center mt-4 text-[11px] text-brand-gray"},vt={id:"print-area",class:"print-only"},wt={class:"label-header"},yt={key:0,class:"branch-name"},kt={key:1,class:"sku-text"},_t={key:0,class:"product-name"},Pt={class:"barcode-wrapper"},St=["innerHTML"],Ct=["src"],jt={class:"label-footer"},zt={key:0,class:"serial-text"},Bt={key:1,class:"serial-text"},Nt={key:2,class:"price-text"},Tt={__name:"BarcodePrintPage",setup(H){const w=J(),h=te(),P=ae(),y=v(null),r=v(null),g=v("product"),f=v(12),p=v([]),k=v({}),$=v(""),C=I(()=>(h.products||[]).map(l=>({...l,displayName:`${l.name} (باركود: ${l.barcode||l.sku}) - المتوفر: ${l.quantity||l.amount||0}`}))),R=I(()=>{const l=$.value.trim().toLowerCase();return l?C.value.filter(e=>e.name&&e.name.toLowerCase().includes(l)||e.sku&&e.sku.toLowerCase().includes(l)||e.barcode&&e.barcode.toLowerCase().includes(l)):C.value}),u=v("thermal_50x25"),U=[{id:"thermal_50x25",label:"ملصق طابعة حرارية صغير",desc:"ملصق فردي لطابعات الباركود الحرارية (Zebra / Xprinter)",size:"50 × 25 مم"},{id:"thermal_60x40",label:"ملصق طابعة حرارية قياسي",desc:"ملصق حراري واسع مع باركود و QR وبيانات كاملة",size:"60 × 40 مم"},{id:"a4_24",label:"ورقة A4 ملصقات جاهزة (24 ملصق)",desc:"شبكة 3 أعمدة × 8 صفوف للطباعة على ورق ملصقات A4",size:"70 × 37 مم"},{id:"a4_30",label:"ورقة A4 ملصقات جاهزة (30 ملصق)",desc:"شبكة 3 أعمدة × 10 صفوف للكميات الكبيرة",size:"70 × 29 مم"},{id:"shelf_tag",label:"بطاقة رف / كرت مستودع",desc:"بطاقة باركود بحجم بطاقة العمل لتعليقها على الأرفف",size:"85 × 50 مم"}],o=v({showName:!0,showSku:!0,showBarcode:!0,showQr:!0,showPrice:!1,showBranch:!0});G(async()=>{if(await h.fetchProducts(),w.query.productId){const l=parseInt(w.query.productId,10);l&&(y.value=l,await j())}else h.products.length>0&&(y.value=h.products[0].id,await j())});async function j(){if(!y.value){r.value=null,p.value=[];return}if(r.value=h.products.find(e=>e.id===y.value)||null,!r.value)return;f.value=r.value.quantity||r.value.amount||12;const l=r.value.barcode||r.value.sku||"PROD";try{k.value[l]=await E.toDataURL(l,{margin:1,width:120})}catch{}try{const e=await re(`/api/ProductItem/product/${r.value.id}`);if(e?.data?.isDone){const a=e.data.objects||(e.data.singleObject?[e.data.singleObject]:[]);p.value=a;for(const b of a){const S=b.serialNumber||b.qrCode||l;k.value[S]||(k.value[S]=await E.toDataURL(S,{margin:1,width:120}))}}}catch{}}const V=I(()=>r.value?Number(r.value.sellingPrice??r.value.unitPrice??0):0),d=I(()=>{if(!r.value)return[];const l=r.value.barcode||r.value.sku||"PROD",e=k.value[l]||"",a=Number(r.value.sellingPrice??r.value.unitPrice??0),b=a>0?a.toFixed(2):null;if(g.value==="serials"&&p.value.length>0)return p.value.map(B=>({name:r.value.name,sku:r.value.sku,barcode:B.serialNumber||l,serial:B.serialNumber,price:b,qrDataUrl:k.value[B.serialNumber]||e}));const S=Math.max(1,Math.min(500,f.value||1)),z=[];for(let B=0;B<S;B++)z.push({name:r.value.name,sku:r.value.sku,barcode:l,serial:null,price:b,qrDataUrl:e});return z});function M(l){return ce(l,{height:35,barWidth:1.5,showText:!0,fontSize:10})}function m(){switch(u.value){case"thermal_50x25":case"thermal_60x40":return"grid grid-cols-1 sm:grid-cols-2 gap-4";case"a4_24":case"a4_30":return"grid grid-cols-2 sm:grid-cols-3 gap-3";case"shelf_tag":return"grid grid-cols-1 sm:grid-cols-2 gap-4";default:return"grid grid-cols-2 gap-3"}}function X(){switch(u.value){case"thermal_50x25":return"print-thermal-50x25";case"thermal_60x40":return"print-thermal-60x40";case"a4_24":return"print-a4-24";case"a4_30":return"print-a4-30";case"shelf_tag":return"print-shelf-tag";default:return"print-a4-24"}}function L(){switch(u.value){case"thermal_50x25":return{minHeight:"110px",width:"100%"};case"thermal_60x40":return{minHeight:"150px",width:"100%"};case"a4_24":return{minHeight:"135px",width:"100%"};case"a4_30":return{minHeight:"115px",width:"100%"};case"shelf_tag":return{minHeight:"180px",width:"100%"};default:return{minHeight:"120px",width:"100%"}}}function Y(){if(!d.value.length)return;const l=document.getElementById("barcode-print-iframe");l&&l.remove();const e=document.createElement("iframe");e.id="barcode-print-iframe",e.style.position="fixed",e.style.top="-9999px",e.style.left="-9999px",e.style.width="0",e.style.height="0",e.style.border="none",document.body.appendChild(e);let a="@page { size: auto; margin: 0; }";u.value==="thermal_50x25"?a="@page { size: 50mm 25mm; margin: 0; }":u.value==="thermal_60x40"?a="@page { size: 60mm 40mm; margin: 0; }":u.value==="shelf_tag"?a="@page { size: 85mm 50mm; margin: 0; }":u.value==="a4_24"?a="@page { size: A4 portrait; margin: 8mm 6mm; }":u.value==="a4_30"&&(a="@page { size: A4 portrait; margin: 6mm 6mm; }");const b=document.getElementById("print-area");if(!b){window.print();return}const S=b.innerHTML,z=e.contentWindow.document;z.open(),z.write(`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>طباعة الملصقات - ${r.value?.name||"الباركود"}</title>
      <style>
        ${a}

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          color: #000000 !important;
          direction: rtl !important;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Cairo", "Tajawal", Tahoma, sans-serif;
        }

        /* 50x25mm Thermal Roll */
        .print-thermal-50x25 {
          width: 50mm;
          margin: 0 auto;
        }
        .print-thermal-50x25 .print-label-item {
          width: 50mm;
          height: 25mm;
          max-height: 25mm;
          padding: 1.5mm 2mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          text-align: center;
          overflow: hidden;
          page-break-inside: avoid;
          break-inside: avoid;
          page-break-after: always;
          break-after: page;
        }
        .print-thermal-50x25 .print-label-item:last-child {
          page-break-after: auto;
          break-after: auto;
        }

        /* 60x40mm Thermal Roll */
        .print-thermal-60x40 {
          width: 60mm;
          margin: 0 auto;
        }
        .print-thermal-60x40 .print-label-item {
          width: 60mm;
          height: 40mm;
          max-height: 40mm;
          padding: 2mm 3mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          text-align: center;
          overflow: hidden;
          page-break-inside: avoid;
          break-inside: avoid;
          page-break-after: always;
          break-after: page;
        }
        .print-thermal-60x40 .print-label-item:last-child {
          page-break-after: auto;
          break-after: auto;
        }

        /* Shelf Tag 85x50mm */
        .print-shelf-tag {
          width: 85mm;
          margin: 0 auto;
        }
        .print-shelf-tag .print-label-item {
          width: 85mm;
          height: 50mm;
          max-height: 50mm;
          padding: 3mm 4mm;
          border: 1px dashed #bbb;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          text-align: center;
          overflow: hidden;
          page-break-inside: avoid;
          break-inside: avoid;
          page-break-after: always;
          break-after: page;
        }
        .print-shelf-tag .print-label-item:last-child {
          page-break-after: auto;
          break-after: auto;
        }

        /* A4 24 labels (3 cols x 8 rows) */
        .print-a4-24 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2.5mm;
          width: 100%;
          page-break-inside: auto;
        }
        .print-a4-24 .print-label-item {
          height: 33.5mm;
          max-height: 33.5mm;
          padding: 2mm;
          border: 1px dotted #ccc;
          border-radius: 4px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          text-align: center;
          overflow: hidden;
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* A4 30 labels (3 cols x 10 rows) */
        .print-a4-30 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2mm;
          width: 100%;
          page-break-inside: auto;
        }
        .print-a4-30 .print-label-item {
          height: 26.5mm;
          max-height: 26.5mm;
          padding: 1.5mm;
          border: 1px dotted #ccc;
          border-radius: 3px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          align-items: center;
          text-align: center;
          overflow: hidden;
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* Content elements inside each label */
        .label-header {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 7.5pt;
          font-weight: bold;
          border-bottom: 0.5pt solid #eee;
          padding-bottom: 1.5px;
          margin-bottom: 1px;
          color: #333;
        }
        .branch-name {
          max-width: 65%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sku-text {
          font-family: monospace;
          direction: ltr;
          font-size: 7pt;
        }
        .product-name {
          font-size: 8pt;
          font-weight: bold;
          line-height: 1.15;
          max-height: 2.3em;
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          width: 100%;
          color: #111;
          margin: 1px 0;
        }
        .barcode-wrapper {
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 3px;
          margin: auto 0;
        }
        .barcode-svg-container {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          min-width: 0;
        }
        .barcode-svg-container svg {
          max-width: 100%;
          height: auto;
          max-height: 12mm;
        }
        .qr-code-img {
          width: 9mm;
          height: 9mm;
          object-fit: contain;
          flex-shrink: 0;
        }
        .label-footer {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 7pt;
          border-top: 0.5pt solid #eee;
          padding-top: 1.5px;
          margin-top: 1px;
          color: #444;
        }
        .serial-text {
          font-family: monospace;
          direction: ltr;
          font-size: 6.5pt;
        }
        .price-text {
          font-weight: bold;
          font-size: 7.5pt;
          color: #000;
        }
      </style>
    </head>
    <body>
      ${S}
    </body>
    </html>
  `),z.close(),setTimeout(()=>{e.contentWindow.focus(),e.contentWindow.print()},250)}return(l,e)=>(n(),s("div",ue,[t("div",be,[t("div",pe,[t("div",null,[t("h1",me,[N(_(W),{class:"w-7 h-7 text-brand-accent"}),e[13]||(e[13]=t("span",null,"طباعة الباركود والملصقات",-1))]),e[14]||(e[14]=t("p",{class:"text-xs text-brand-gray mt-1"}," توليد وتخصيص ملصقات الباركود و الـ QR للأصناف والأجهزة، مع دعم الطابعات الحرارية وورق A4 ",-1))]),t("div",xe,[t("button",{type:"button",onClick:Y,disabled:!r.value,class:"bg-brand-accent hover:bg-brand-accent/90 text-brand-dark font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all"},[N(_(W),{class:"w-4 h-4"}),e[15]||(e[15]=t("span",null,"طباعة الملصقات الآن",-1))],8,he)])]),t("div",ge,[t("div",fe,[t("div",ve,[t("h3",we,[N(_(ne),{class:"w-4 h-4 text-brand-accent"}),e[16]||(e[16]=t("span",null,"1. اختيار الصنف المراد طباعة باركود له",-1))]),t("div",ye,[e[17]||(e[17]=t("label",{class:"block text-[11px] font-semibold text-brand-gray"},"اختر الصنف من المخزون",-1)),x(t("input",{"onUpdate:modelValue":e[0]||(e[0]=a=>$.value=a),type:"text",placeholder:"ابحث باسم الصنف أو الباركود...",class:"w-full px-3 py-1.5 bg-brand-light dark:bg-white/5 border border-brand-gray/25 rounded-xl text-xs text-brand-dark dark:text-white focus:outline-none focus:border-brand-accent placeholder:text-brand-gray/60"},null,512),[[D,$.value]]),x(t("select",{"onUpdate:modelValue":e[1]||(e[1]=a=>y.value=a),onChange:j,class:"w-full px-3 py-2 bg-brand-light dark:bg-white/5 border border-brand-gray/25 rounded-xl text-xs font-semibold text-brand-dark dark:text-white focus:outline-none focus:border-brand-accent cursor-pointer"},[t("option",ke,"-- اختر الصنف من المخزون ("+i(R.value.length)+") --",1),(n(!0),s(A,null,Q(R.value,a=>(n(),s("option",{key:a.id,value:a.id},i(a.displayName),9,_e))),128))],544),[[K,y.value]])]),r.value?(n(),s("div",Pe,[t("div",Se,[t("span",Ce,i(r.value.name),1),t("span",je,i(r.value.sku),1)]),t("div",ze,[e[18]||(e[18]=t("span",null,"الباركود المسجل:",-1)),t("span",Be,i(r.value.barcode||"تلقائي"),1)]),t("div",Ne,[e[19]||(e[19]=t("span",null,"الفئة:",-1)),t("span",null,i(r.value.categoryName||"عام"),1)]),V.value?(n(),s("div",Te,[e[20]||(e[20]=t("span",null,"السعر:",-1)),t("span",$e,i(V.value.toFixed(2))+" ج.م",1)])):c("",!0)])):c("",!0),r.value&&p.value.length>0?(n(),s("div",Re,[e[21]||(e[21]=t("label",{class:"block text-[11px] font-semibold text-brand-gray mb-1.5"},"نوع الملصق المطلوب:",-1)),t("div",Ue,[t("button",{type:"button",onClick:e[2]||(e[2]=a=>g.value="product"),class:q(["p-2 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer",g.value==="product"?"bg-brand-accent/15 text-brand-dark dark:text-brand-accent border-brand-accent":"bg-brand-light text-brand-gray border-brand-gray/20"])}," ملصق الصنف العام ",2),t("button",{type:"button",onClick:e[3]||(e[3]=a=>g.value="serials"),class:q(["p-2 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer",g.value==="serials"?"bg-brand-accent/15 text-brand-dark dark:text-brand-accent border-brand-accent":"bg-brand-light text-brand-gray border-brand-gray/20"])}," ملصقات السيريال ("+i(p.value.length)+") ",3)])])):c("",!0)]),t("div",Ve,[t("h3",qe,[N(_(oe),{class:"w-4 h-4 text-brand-accent"}),e[22]||(e[22]=t("span",null,"2. إعدادات القالب ومقاس الورق",-1))]),t("div",null,[e[23]||(e[23]=t("label",{class:"block text-[11px] font-semibold text-brand-gray mb-1.5"},"قالب ومقاس الملصق",-1)),t("div",Me,[(n(),s(A,null,Q(U,a=>t("label",{key:a.id,class:q(["flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all text-xs",u.value===a.id?"bg-brand-accent/10 border-brand-accent text-brand-dark dark:text-white font-bold":"border-brand-gray/15 hover:bg-brand-light dark:hover:bg-white/5 text-brand-gray"])},[t("div",Ie,[x(t("input",{type:"radio",value:a.id,"onUpdate:modelValue":e[4]||(e[4]=b=>u.value=b),class:"text-brand-accent focus:ring-brand-accent"},null,8,Ae),[[ee,u.value]]),t("div",null,[t("span",null,i(a.label),1),t("span",Qe,i(a.desc),1)])]),t("span",He,i(a.size),1)],2)),64))])]),g.value==="product"?(n(),s("div",Le,[t("div",null,[e[24]||(e[24]=t("label",{class:"block text-[11px] font-semibold text-brand-gray mb-1"},"عدد الملصقات المطلوب",-1)),x(t("input",{"onUpdate:modelValue":e[5]||(e[5]=a=>f.value=a),type:"number",min:"1",max:"500",class:"w-full px-3 py-2 rounded-xl text-xs bg-brand-light dark:bg-brand-dark/50 border border-brand-gray/25 text-brand-dark dark:text-white focus:outline-none focus:border-brand-accent font-mono font-bold"},null,512),[[D,f.value,void 0,{number:!0}]])]),t("div",De,[t("button",{type:"button",onClick:e[6]||(e[6]=a=>f.value=r.value?.quantity||r.value?.amount||10),class:"w-full py-2 px-3 rounded-xl text-[11px] font-bold bg-brand-light hover:bg-brand-soft text-brand-dark border border-brand-gray/20 transition cursor-pointer"}," مطابقة الكمية بالمخزن ")])])):c("",!0),t("div",Oe,[e[31]||(e[31]=t("span",{class:"block font-bold text-brand-dark dark:text-white text-[11px]"},"محتويات الملصق:",-1)),t("div",Ee,[t("label",We,[x(t("input",{type:"checkbox","onUpdate:modelValue":e[7]||(e[7]=a=>o.value.showName=a),class:"rounded text-brand-accent"},null,512),[[T,o.value.showName]]),e[25]||(e[25]=t("span",null,"اسم المنتج",-1))]),t("label",Fe,[x(t("input",{type:"checkbox","onUpdate:modelValue":e[8]||(e[8]=a=>o.value.showSku=a),class:"rounded text-brand-accent"},null,512),[[T,o.value.showSku]]),e[26]||(e[26]=t("span",null,"رمز SKU",-1))]),t("label",Ze,[x(t("input",{type:"checkbox","onUpdate:modelValue":e[9]||(e[9]=a=>o.value.showBarcode=a),class:"rounded text-brand-accent"},null,512),[[T,o.value.showBarcode]]),e[27]||(e[27]=t("span",null,"الباركود الخطي",-1))]),t("label",Xe,[x(t("input",{type:"checkbox","onUpdate:modelValue":e[10]||(e[10]=a=>o.value.showQr=a),class:"rounded text-brand-accent"},null,512),[[T,o.value.showQr]]),e[28]||(e[28]=t("span",null,"رمز QR Code",-1))]),t("label",Ye,[x(t("input",{type:"checkbox","onUpdate:modelValue":e[11]||(e[11]=a=>o.value.showPrice=a),class:"rounded text-brand-accent"},null,512),[[T,o.value.showPrice]]),e[29]||(e[29]=t("span",null,"السعر (إن وجد)",-1))]),t("label",Ge,[x(t("input",{type:"checkbox","onUpdate:modelValue":e[12]||(e[12]=a=>o.value.showBranch=a),class:"rounded text-brand-accent"},null,512),[[T,o.value.showBranch]]),e[30]||(e[30]=t("span",null,"اسم الفرع",-1))])])])])]),t("div",Ke,[t("div",Je,[t("div",et,[t("h3",tt,[N(_(le),{class:"w-4 h-4 text-brand-accent"}),e[32]||(e[32]=t("span",null,"المعاينة المباشرة قبل الطباعة (Live Preview)",-1))]),t("span",at," إجمالي الملصقات: "+i(d.value.length)+" ملصق ",1)]),r.value?(n(),s("div",st,[t("div",{class:q(m())},[(n(!0),s(A,null,Q(d.value.slice(0,36),(a,b)=>(n(),s("div",{key:b,class:"bg-white text-black p-2.5 rounded-lg shadow-sm border border-slate-200 flex flex-col justify-between items-center text-center overflow-hidden transition-transform hover:scale-[1.02]",style:O(L())},[t("div",nt,[o.value.showBranch?(n(),s("span",ot,i(_(P).branchName||"نظام العهدة"),1)):c("",!0),o.value.showSku?(n(),s("span",lt,i(a.sku),1)):c("",!0)]),o.value.showName?(n(),s("div",it,i(a.name),1)):c("",!0),t("div",dt,[o.value.showBarcode?(n(),s("div",ct,[t("div",{class:"w-full h-9 flex items-center justify-center",innerHTML:M(a.barcode)},null,8,ut)])):c("",!0),o.value.showQr?(n(),s("div",bt,[t("img",{src:a.qrDataUrl,class:"w-10 h-10 object-contain border border-slate-100 rounded",alt:"QR"},null,8,pt)])):c("",!0)]),t("div",mt,[a.serial?(n(),s("span",xt,"S/N: "+i(a.serial),1)):(n(),s("span",ht,"صنف مخزني")),o.value.showPrice&&a.price?(n(),s("span",gt,i(a.price)+" ج.م ",1)):c("",!0)])],4))),128))],2),d.value.length>36?(n(),s("div",ft," تم عرض أول 36 ملصق بالمعاينة. ستتم طباعة كافة الـ "+i(d.value.length)+" ملصق عند الضغط على زر الطباعة. ",1)):c("",!0)])):(n(),s("div",rt,[N(_(ie),{class:"w-12 h-12 mx-auto text-brand-gray/40 stroke-[1.5]"}),e[33]||(e[33]=t("p",{class:"text-xs font-bold"},"يرجى اختيار صنف من القائمة لعرض وطباعة ملصقات الباركود",-1)),e[34]||(e[34]=t("p",{class:"text-[11px] opacity-75"},"يمكنك طباعة باركود الصنف للمنتجات التي ليس لها أرقام تسلسلية ولصقها مباشرة عليها",-1))]))])])])]),t("div",vt,[t("div",{class:q(X())},[(n(!0),s(A,null,Q(d.value,(a,b)=>(n(),s("div",{key:b,class:"print-label-item",style:O(L())},[t("div",wt,[o.value.showBranch?(n(),s("span",yt,i(_(P).branchName||"نظام العهدة"),1)):c("",!0),o.value.showSku?(n(),s("span",kt,i(a.sku),1)):c("",!0)]),o.value.showName?(n(),s("div",_t,i(a.name),1)):c("",!0),t("div",Pt,[o.value.showBarcode?(n(),s("div",{key:0,class:"barcode-svg-container",innerHTML:M(a.barcode)},null,8,St)):c("",!0),o.value.showQr?(n(),s("img",{key:1,src:a.qrDataUrl,class:"qr-code-img",alt:"QR"},null,8,Ct)):c("",!0)]),t("div",jt,[a.serial?(n(),s("span",zt,"S/N: "+i(a.serial),1)):(n(),s("span",Bt,"#"+i(a.barcode),1)),o.value.showPrice&&a.price?(n(),s("span",Nt,i(a.price)+" ج.م ",1)):c("",!0)])],4))),128))],2)])]))}},Ht=se(Tt,[["__scopeId","data-v-8c6e2f7d"]]);export{Ht as default};
