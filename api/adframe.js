export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const target = String(req.query.url || "");
  if (!/^https?:\/\//i.test(target)) {
    return res.status(400).send("Invalid ad URL");
  }

  try {
    let url = target;
    let upstream = null;
    let html = "";
    let ct = "text/html; charset=utf-8";

    // Follow up to 4 HTTP + meta-refresh + simple JS redirect hops so REAL full-screen sponsor page loads!
    for (let hop = 0; hop < 4; hop++) {
      upstream = await fetch(url, {
        redirect: "follow",
        headers: {
          "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-IN,en-US;q=0.9,en;q=0.8",
          "Referer": "https://hannutv.blogspot.com/"
        }
      });
      url = upstream.url || url;
      ct = upstream.headers.get("content-type") || "text/html; charset=utf-8";
      if (!ct.includes("text/html")) break;
      html = await upstream.text();
      const metaRedir = html.match(/<meta[^>]+http-equiv=["']?refresh["']?[^>]+url=([^"'\s>]+)/i);
      if (metaRedir && metaRedir[1]) {
        const nextUrl = new URL(metaRedir[1].replace(/['"]/g, ""), url).href;
        if (nextUrl !== url && /^https?:\/\//i.test(nextUrl)) { url = nextUrl; continue; }
      }
      const jsRedir = html.match(/(?:window\.location(?:\.href)?|location\.replace)\s*(?:=|\()\s*["'](https?:\/\/[^"']+)["']/i);
      if (jsRedir && jsRedir[1] && jsRedir[1] !== url && html.length < 4000) {
        url = jsRedir[1]; continue;
      }
      break;
    }

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

    // Verifier script: ONLY sends HTV_FULL_AD_LOADED to parent if REAL visible ad content actually renders!
    const verifierScript = `<style>html,body{margin:0;padding:0;width:100%;max-width:100vw;min-height:100dvh;overflow-x:hidden;}</style>`
      + `<script>(function(){try{window.onbeforeunload=null;}catch(e){}
      var sent=false;
      function verifyRealAd(){
        if(sent)return;
        try{
          var txt=((document.body&&document.body.innerText)||"").trim();
          var low=txt.toLowerCase();
          if(low.indexOf("information center")>=0 && low.indexOf("about this resource")>=0) return;
          if(low.indexOf("404 not found")>=0 || low.indexOf("access denied")>=0 || low.indexOf("just a moment")>=0) return;
          var visMedia=0;
          var els=document.querySelectorAll("img,video,canvas,svg,button,a,iframe");
          for(var i=0;i<els.length;i++){
            var r=els[i].getBoundingClientRect();
            if(r.width>40 && r.height>25){ visMedia++; break; }
          }
          if(txt.length>30 || visMedia>0){
            sent=true;
            window.parent.postMessage({type:"HTV_FULL_AD_LOADED"}, "*");
          }
        }catch(e){}
      }
      var iv=setInterval(function(){ verifyRealAd(); if(sent) clearInterval(iv); }, 350);
      setTimeout(verifyRealAd, 600);
      })();<\/script>`;

    if (ct.includes("text/html")) {
      html = html.replace(/<meta[^>]+http-equiv=["']?Content-Security-Policy["']?[^>]*>/gi, "");
      const baseTag = `<base href="${url.replace(/"/g, "&quot;")}" target="_blank">`;
      if (/<head[^>]*>/i.test(html)) {
        html = html.replace(/<head[^>]*>/i, m => m + baseTag + verifierScript);
      } else {
        html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${baseTag}${verifierScript}</head><body>${html}</body></html>`;
      }
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.status(200).send(html);
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader("Content-Type", ct);
    return res.status(upstream.status).send(buf);
  } catch (err) {
    // Return 502 so parent DOES NOT falsely mark full-screen ad as loaded — 15s banner fallback will trigger cleanly!
    return res.status(502).send("Ad upstream unavailable");
  }
}
