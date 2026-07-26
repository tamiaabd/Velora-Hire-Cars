import puppeteer from "puppeteer-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
async function run(w,h,label){
  const b = await puppeteer.launch({executablePath:CHROME,headless:"new",args:["--no-sandbox","--disable-gpu",`--window-size=${w},${h}`]});
  const p = await b.newPage(); await p.setViewport({width:w,height:h,deviceScaleFactor:1});
  await p.goto("http://localhost:3000/",{waitUntil:"networkidle2",timeout:60000});
  await new Promise(r=>setTimeout(r,2500));
  const m = await p.evaluate(()=>{
    const rect=(r)=>r?{top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height)}:null;
    const vw=window.innerWidth;
    const hero=document.querySelector('[aria-labelledby="homepage-title"]');
    const img=hero?hero.querySelector("img"):null;
    const sec=document.querySelector('[aria-labelledby="launcher-title"]');
    const form=sec?sec.querySelector("form"):null; const card=form?form.parentElement:null;
    const hb=hero?hero.getBoundingClientRect().bottom:0;
    const elBelow=document.elementFromPoint(vw/2, hb+30);
    return {
      hero:rect(hero?hero.getBoundingClientRect():null),
      card:rect(card?card.getBoundingClientRect():null),
      cardBg: card?getComputedStyle(card).backgroundColor:null,
      cardClass: card?card.className:null,
      sectionBg: sec?getComputedStyle(sec).backgroundColor:null,
      bodyBg:getComputedStyle(document.body).backgroundColor,
      belowTag: elBelow?elBelow.tagName+"."+elBelow.className:"none",
      belowBg: elBelow?getComputedStyle(elBelow).backgroundColor:null,
    };
  });
  const gap=(m.hero&&m.card)?(m.card.top-m.hero.bottom):null;
  console.log(`\n=== ${label} ${w}x${h} ===`);
  console.log("hero:",m.hero);
  console.log("card:",m.card);
  console.log("cardBg:",m.cardBg);
  console.log("section(launcherSection) bg:",m.sectionBg,"| bodyBg:",m.bodyBg);
  console.log("element 30px below hero bottom:",m.belowTag,"| its bg:",m.belowBg);
  console.log("gap(card.top-hero.bottom):",gap,"px", gap===0?"FLUSH":(gap>0?"CARD BELOW HERO by "+gap+"px":"CARD OVERLAPS HERO by "+(-gap)+"px"));
  await p.screenshot({path:`C:/Users/Tamia/AppData/Local/Temp/shot_${label}.png`});
  await b.close();
}
await run(1440,1280,"desktop");
await run(390,1100,"mobile");
