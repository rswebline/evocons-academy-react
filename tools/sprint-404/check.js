const bar = {title:'Questo Natale, regala futuro.',description:'Una Gift Card',theme:'christmas',label:'Scopri la Gift Card',destination:'/gift-card/'};
const start=Date.now();
window.fetch=async url=>new Response(JSON.stringify({data: String(url).includes('promotions') ? {
 now:Date.now(), evergreen:{...bar,title:'Evergreen',end:null},
 campaign:location.search.includes('off')||Date.now()-start>=2600?null:{...bar,end:start+2600,payment:'https://www.paypal.com/ncp/payment/FAKE'}
}:[]}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
window.onload=async()=>{
 if(location.search==='?mobile'){
   const frames=[];
   for(const width of [320,390,1024]) for(const path of ['/','/gift-card/']){
    const frame=document.createElement('iframe');
    frame.style.border='0';frame.width=width;frame.height=800;frame.src=path;document.body.append(frame);frames.push(frame);
   }
   await wait(4000);
   document.title=frames.map(f=>f.contentDocument.title).join(' | ');
   return;
 }
 const q=s=>document.querySelector(s);
 const out=[];
 function check(name,value){out.push(name+'='+!!value)}
 function scroll(y){window.scrollTo({top:y,behavior:'instant'});dispatchEvent(new Event('scroll'))}
 await wait(300);
 check('width',document.documentElement.scrollWidth<=innerWidth);
 check('initial',!q('.promo'));
 if(location.pathname==='/'){
 const copy=q('.academy-orientation-copy');
 out.push('copyPx='+copy.clientWidth);
 check('orientation',copy.clientWidth>=Math.min(280,innerWidth*.85) && copy.scrollWidth<=copy.clientWidth);
 check('amber',getComputedStyle(q('.academy-hero-actions a')).backgroundColor==='rgb(255, 179, 66)');
 scroll(1400);await wait(150);
 check('sticky',Math.abs((q('.promo')?.getBoundingClientRect().bottom||0)-innerHeight)<2);
 check('barHeight',q('.promo').clientHeight>=90 && q('.promo').scrollHeight<=q('.promo').clientHeight);
 check('fit',q('.promo')?.scrollWidth<=innerWidth);
 scroll(0);await wait(150);check('hide',!q('.promo'));
 scroll(1500);await wait(2300);check('expiry',q('.promo strong')?.textContent==='Evergreen');
 q('.promo button')?.click();await wait(100);check('close',!q('.promo'));
 }else{
 if(q('.gift-card')) check('ribbon',getComputedStyle(q('.gift-card'),'::before').transform!=='none');
 check('payment',!!q('a[href*="paypal.com"]')===!location.search.includes('off'));
 check('gift',!!q('.gift-card')===!location.search.includes('off'));
 await wait(2600);check('expired',!q('a[href*="paypal.com"]'));
 }
 document.title=innerWidth+' '+out.join(' ');
}
