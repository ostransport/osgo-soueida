from playwright.sync_api import sync_playwright
import base64
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.goto('http://localhost:8766/legal.html'); pg.wait_for_timeout(500)
    for mm in (58,80):
        u=pg.evaluate("""async (mm)=>{ const m=await import('/js/print.js'); await document.fonts.ready; const L=m.ticketLines({no:'017',createdAt:Date.now(),items:[{q:2,n:'شاورما دجاج مع ثوم',p:1.5},{q:1,n:'فلافل',p:2}],sub:5,rnote:'بدون حار — حساسية من السمسم',cname:'لينا',pname:'كمال'},{t:k=>({rnoteR:'ملاحظة / حساسية',rSub:'المجموع',prnPaid:'مدفوع',prnCash:'الدفع نقداً'}[k]||k),money:v=>Math.round(v*134.5)+' ل.س',shop:'مطعم على نار',branch:'شهبا',to:'السويداء – المركز',loc:'ar-SY',rtl:true}); const c=m.ticketCanvas(L,mm,true); const bytes=m.escposFromCanvas(c,1); return [c.toDataURL('image/png'), bytes.length]; }""", mm)
        open(f'/tmp/ticket{mm}.png','wb').write(base64.b64decode(u[0].split(',')[1])); print(mm, 'escpos bytes', u[1])
    b.close()
