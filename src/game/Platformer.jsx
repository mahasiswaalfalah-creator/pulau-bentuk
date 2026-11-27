import { useEffect, useRef, useState } from "react";
import "./Platformer.css";

const BASE_LAYOUTS = {
  1: { width: 2400, platforms: [[1,0,1420],[1,320,1420],[3,660,1330],[2,950,1230],[1,1190,1420],[3,1500,1320],[2,1790,1240],[1,2000,1420]] },
  2: { width: 2500, platforms: [[1,0,1420],[2,300,1340],[2,560,1260],[3,820,1180],[2,1100,1280],[1,1340,1420],[2,1640,1330],[3,1900,1240],[1,2150,1420]] },
  3: { width: 2700, platforms: [[1,0,1420],[3,330,1350],[3,640,1270],[2,950,1180],[3,1230,1260],[1,1560,1420],[2,1860,1320],[3,2120,1230],[1,2400,1420]] },
};

const asset = (name) => `/assets/game/${name}.svg`;

function getLevelConfig(levelId) {
  const worldId = Math.ceil(levelId / 6);
  if (levelId <= 3) {
    return { ...BASE_LAYOUTS[levelId], worldId, levelId };
  }

  const widths = { 1: 263, 2: 169, 3: 222 };
  const platformCount = 8 + (levelId % 3);
  const platforms = [];
  let x = 0;
  let y = 1420;

  for (let index = 0; index < platformCount; index += 1) {
    const type = index === 0 || index === platformCount - 1
      ? 1
      : ((levelId * 2 + index * 3 + worldId) % 3) + 1;
    const heightShift = (((levelId * 7 + index * 11) % 5) - 2) * 32;
    y = Math.max(1120, Math.min(1420, y + heightShift));
    platforms.push([type, x, y]);
    const gap = 55 + ((levelId * 13 + index * 17) % 55);
    x += widths[type] + gap;
  }

  return { width: x + 260, platforms, worldId, levelId };
}

export default function Platformer({ levelId, onComplete, onBack }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const keysRef = useRef({ left: false, right: false, jump: false });
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);
  const [collected, setCollected] = useState(0);
  const [coins, setCoins] = useState(0);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const config = getLevelConfig(levelId);
    let active = true;
    let raf = 0;
    let previous = 0;
    let accumulator = 0;
    const images = {};
    const imageNames = ["landscape","hero","sign","flaghill","platform1","platform2","platform3","tri","sq","circ","bush1","bush2","bush3","bush4"];
    let loaded = 0;
    imageNames.forEach((name) => {
      const img = new Image();
      img.src = asset(name);
      img.onload = () => { loaded += 1; };
      images[name] = img;
    });

    const platforms = config.platforms.map(([type,x,y]) => ({
      type, x, y, top: y + 16, imgName: `platform${type}`,
      width: ({1:263,2:169,3:222})[type],
    }));
    const shapeSets = {
      1: ["tri", "sq", "circ", "tri", "sq"],
      2: ["sq", "sq", "tri", "sq", "tri"],
      3: ["tri", "tri", "tri", "sq", "tri"],
      4: ["circ", "circ", "circ", "circ", "circ"],
      5: ["tri", "sq", "circ", "sq", "tri"],
    };
    const kinds = shapeSets[config.worldId] || shapeSets[5];
    const indices = [1,2,3,5,6];
    const items = indices.map((index,i) => ({
      kind: kinds[i],
      x: platforms[Math.min(index,platforms.length-1)].x + platforms[Math.min(index,platforms.length-1)].width/2,
      y: platforms[Math.min(index,platforms.length-1)].top - 110,
      got: false,
    }));
    const coinItems = [];
    for (let i=0;i<platforms.length-1;i++) {
      const a=platforms[i], b=platforms[i+1];
      coinItems.push({x:(a.x+a.width+b.x)/2,y:Math.min(a.top,b.top)-190,got:false});
      coinItems.push({x:a.x+a.width*.25,y:a.top-90,got:false});
    }
    const last=platforms[platforms.length-1];
    const game = {
      width:config.width, worldId:config.worldId, platforms, items, coinItems, flag:last.x+last.width/2+20,
      player:{x:90,y:platforms[0].top-300,vx:0,vy:0,facing:1,grounded:false},
      checkpoint:{x:110,y:platforms[0].top}, camera:0, ticks:0, done:false, jumpWasDown:false,
    };
    gameRef.current=game;

    const ctx=canvasRef.current?.getContext("2d");
    const drawImage=(name,x,y,w,h)=>{
      const img=images[name];
      if(img?.complete && img.naturalWidth) ctx.drawImage(img,x,y,w||img.width,h||img.height);
    };
    const draw=()=>{
      if(!ctx || !active) return;
      const g=game,p=g.player,scale=628/941,camera=g.camera;
      ctx.setTransform(scale,0,0,scale,0,0);
      const gradient=ctx.createLinearGradient(0,0,0,1672);
      gradient.addColorStop(0,"#3fa4ee"); gradient.addColorStop(1,"#bfe6ff");
      ctx.fillStyle=gradient; ctx.fillRect(0,0,941,1672);
      const bg=images.landscape;
      if(bg?.complete && bg.naturalWidth){
        const bgWidth=bg.width*1672/bg.height;
        ctx.drawImage(bg,-(bgWidth-941)*camera/(g.width-941),0,bgWidth,1672);
      }
      const worldTints = {1:"#fff0a020",2:"#2c8c4b18",3:"#8b6bc418",4:"#2cbbd018",5:"#d88ce018"};
      ctx.fillStyle=worldTints[g.worldId] || "#ffffff18";ctx.fillRect(0,0,941,1672);
      const sign=images.sign;
      if(sign?.complete && sign.naturalWidth) drawImage("sign",20-camera,g.platforms[0].top-sign.height*.7+10,sign.width*.7,sign.height*.7);
      g.platforms.forEach((pl,i)=>{
        drawImage(pl.imgName,pl.x-camera,pl.y,pl.width,130);
        const bush=images[`bush${i%4+1}`];
        if(i && i<g.platforms.length-1 && bush?.complete && bush.naturalWidth)
          ctx.drawImage(bush,pl.x+pl.width*.62-camera,pl.top-bush.height*.55+14,bush.width*.55,bush.height*.55);
      });
      const flag=images.flaghill;
      if(flag?.complete && flag.naturalWidth) drawImage("flaghill",g.flag-camera-flag.width*.4,last.top-flag.height*.8+16,flag.width*.8,flag.height*.8);
      const bob=Math.sin(g.ticks/14)*8;
      g.items.forEach(item=>{
        if(item.got)return;
        const img=images[item.kind];
        if(img?.complete && img.naturalWidth) ctx.drawImage(img,item.x-camera-img.width*.4,item.y+bob-img.height*.4,img.width*.8,img.height*.8);
      });
      g.coinItems.forEach(item=>{
        if(item.got)return;
        const x=item.x-camera,y=item.y+bob;
        ctx.beginPath();ctx.arc(x,y,20,0,Math.PI*2);ctx.fillStyle="#ffc61a";ctx.fill();
        ctx.lineWidth=5;ctx.strokeStyle="#d98f00";ctx.stroke();
      });
      const hero=images.hero;
      if(hero?.complete && hero.naturalWidth){
        const w=hero.width*.62,h=hero.height*.62,run=Math.abs(p.vx)>0&&p.grounded?Math.sin(g.ticks/3)*.08:0;
        ctx.save();ctx.translate(p.x-camera,p.y+8);ctx.rotate(run+(p.grounded?0:p.vy*.004*p.facing));ctx.scale(p.facing,1);
        ctx.drawImage(hero,-w/2,-h+(p.grounded?Math.abs(run)*80:0),w,h);ctx.restore();
      }
    };
    const step=()=>{
      const p=game.player,k=keysRef.current;
      game.ticks++;
      p.vx=(Number(k.right)-Number(k.left))*9;
      if(p.vx)p.facing=p.vx>0?1:-1;
      p.x=Math.max(40,Math.min(game.width-40,p.x+p.vx));
      p.vy+=1.3;const oldY=p.y;p.y+=p.vy;p.grounded=false;
      for(const pl of game.platforms){
        if(p.vy>=0 && p.x+30>pl.x && p.x-30<pl.x+pl.width && oldY<=pl.top+6 && p.y>=pl.top){
          p.y=pl.top;p.vy=0;p.grounded=true;
          game.checkpoint={x:Math.max(pl.x+60,Math.min(p.x,pl.x+pl.width-60)),y:pl.top};
        }
      }
      if(k.jump && !game.jumpWasDown && p.grounded){p.vy=-27;p.grounded=false;}
      game.jumpWasDown = k.jump;
      if(p.y>1850){p.x=game.checkpoint.x;p.y=game.checkpoint.y-200;p.vy=0;setToast("Kembali ke titik aman!");}
      game.camera=Math.max(0,Math.min(game.width-941,p.x-330));
      const hit=(o)=>Math.hypot(o.x-p.x,o.y-(p.y-55))<75;
      game.items.forEach(o=>{if(!o.got&&hit(o)){o.got=true;setCollected(game.items.filter(v=>v.got).length);}});
      game.coinItems.forEach(o=>{if(!o.got&&hit(o)){o.got=true;setCoins(game.coinItems.filter(v=>v.got).length);}});
      if(p.x>game.flag-50 && game.ticks>30){
        if(game.items.some(o=>!o.got)){p.x=game.flag-60;setToast("Kumpulkan semua 5 bentuk terlebih dahulu.");}
        else {
          game.done=true;
          const shapeNames = { tri: "Segitiga", sq: "Persegi", circ: "Lingkaran" };
          onCompleteRef.current?.({
            collected: game.items.length,
            coins: game.coinItems.filter(o=>o.got).length,
            collection: game.items.map(item => shapeNames[item.kind]),
          });
        }
      }
    };
    const frame=(time)=>{
      if(!active)return;
      if(!pausedRef.current){
        accumulator+=Math.min(100,time-previous);
        while(accumulator>=16.67&&!game.done){step();accumulator-=16.67;}
        draw();
      }
      previous=time;raf=requestAnimationFrame(frame);
    };
    const keyMap={ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"jump",w:"jump"," ":"jump"};
    const down=(e)=>{const key=keyMap[e.key];if(key){keysRef.current[key]=true;e.preventDefault();}};
    const up=(e)=>{const key=keyMap[e.key];if(key)keysRef.current[key]=false;};
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);
    raf=requestAnimationFrame(frame);
    return ()=>{
      active=false;cancelAnimationFrame(raf);
      window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);
      gameRef.current=null;
    };
  },[levelId]);

  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(""),1800);return()=>clearTimeout(timer);},[toast]);

  const setControl=(key,value)=>{keysRef.current[key]=value;};
  return (
    <section className="platformer-page">
      <div className="platformer-stage">
        <canvas ref={canvasRef} width="628" height="1115" aria-label="Permainan petualangan mengumpulkan bentuk" />
        <div className="platformer-hud">
          <button onClick={()=>setPaused(true)} aria-label="Jeda permainan">Ⅱ</button>
          <span>🪙 {coins}</span><span>🌟 Dunia {Math.ceil(levelId / 6)} · Level {levelId}</span><span>◇ {collected}/5</span>
        </div>
        <div className="platformer-controls">
          <button onPointerDown={e=>{e.preventDefault();setControl("left",true);}} onPointerUp={()=>setControl("left",false)} onPointerLeave={()=>setControl("left",false)} onPointerCancel={()=>setControl("left",false)}>‹</button>
          <button onPointerDown={e=>{e.preventDefault();setControl("right",true);}} onPointerUp={()=>setControl("right",false)} onPointerLeave={()=>setControl("right",false)} onPointerCancel={()=>setControl("right",false)}>›</button>
          <button onPointerDown={e=>{e.preventDefault();setControl("jump",true);}} onPointerUp={()=>setControl("jump",false)} onPointerLeave={()=>setControl("jump",false)} onPointerCancel={()=>setControl("jump",false)}>↑</button>
        </div>
        {toast && <div className="platformer-toast">{toast}</div>}
        {paused && <div className="platformer-pause"><div><h2>Permainan Dijeda</h2><button onClick={()=>setPaused(false)}>Lanjutkan</button><button onClick={onBack}>Kembali ke Peta</button></div></div>}
      </div>
      <p className="platformer-help">Gunakan tombol arah untuk bergerak dan tombol ↑ untuk melompat. Kumpulkan 5 bentuk sebelum mencapai bendera.</p>
    </section>
  );
}
