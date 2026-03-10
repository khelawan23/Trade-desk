import { useState, useEffect, useRef, useCallback, Fragment } from "react";

// ════════════════════════════════════════════════════════════════
// GLOBAL STYLES
// ════════════════════════════════════════════════════════════════
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@300;400;500;600;700&family=Syne:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #05060f; --s1: #0b0d1a; --s2: #0f1120; --s3: #141728;
    --border: #1a1d30; --border2: #222540;
    --accent: #4f6ef7; --accent2: #8b5cf6; --accent3: #06d6a0;
    --buy: #00e676; --sell: #f43f5e; --hold: #ffa502;
    --text: #eef0fb; --muted: #434670; --muted2: #6b6f9a;
    --gold: #f59e0b;
  }
  body { background: var(--bg); color: var(--text); font-family: 'Syne', sans-serif; overflow-x: hidden; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--s1); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }
  input, button { font-family: inherit; }
  input:focus { outline: none; border-color: var(--accent) !important; }

  @keyframes pulse     { 0%,100%{opacity:1} 50%{opacity:.3} }
  @keyframes spin      { to{transform:rotate(360deg)} }
  @keyframes blink     { 0%,100%{opacity:1} 50%{opacity:0} }
  @keyframes sellPulse { 0%,100%{opacity:1} 50%{opacity:.6} }
  @keyframes orbFloat  { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(40px,-30px) scale(1.05)} 66%{transform:translate(-20px,40px) scale(.97)} }
  @keyframes ticker    { from{transform:translateX(0)} to{transform:translateX(-50%)} }
  @keyframes fadeSlide { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes modalIn   { from{opacity:0;transform:scale(.96) translateY(12px)} to{opacity:1;transform:scale(1) translateY(0)} }

  .td-row-hover:hover td { background: rgba(255,255,255,.025) !important; }
  .td-row-buy { border-left: 2px solid var(--accent) !important; background: rgba(79,110,247,.04) !important; }
  .td-row-sell { border-left: 2px solid var(--sell) !important; background: rgba(244,63,94,.07) !important; animation: sellPulse 2.5s ease-in-out infinite; }
`;

// ════════════════════════════════════════════════════════════════
// DATA
// ════════════════════════════════════════════════════════════════
const NIFTY50 = [
  {sym:'RELIANCE.NS',name:'Reliance Industries'},
  {sym:'TCS.NS',name:'Tata Consultancy Services'},
  {sym:'HDFCBANK.NS',name:'HDFC Bank'},
  {sym:'BHARTIARTL.NS',name:'Bharti Airtel'},
  {sym:'ICICIBANK.NS',name:'ICICI Bank'},
  {sym:'INFOSYS.NS',name:'Infosys'},
  {sym:'SBIN.NS',name:'State Bank of India'},
  {sym:'HINDUNILVR.NS',name:'Hindustan Unilever'},
  {sym:'ITC.NS',name:'ITC Ltd'},
  {sym:'KOTAKBANK.NS',name:'Kotak Mahindra Bank'},
  {sym:'LT.NS',name:'Larsen & Toubro'},
  {sym:'HCLTECH.NS',name:'HCL Technologies'},
  {sym:'BAJFINANCE.NS',name:'Bajaj Finance'},
  {sym:'MARUTI.NS',name:'Maruti Suzuki'},
  {sym:'AXISBANK.NS',name:'Axis Bank'},
  {sym:'ASIANPAINT.NS',name:'Asian Paints'},
  {sym:'SUNPHARMA.NS',name:'Sun Pharmaceutical'},
  {sym:'TITAN.NS',name:'Titan Company'},
  {sym:'WIPRO.NS',name:'Wipro'},
  {sym:'ONGC.NS',name:'ONGC'},
  {sym:'NTPC.NS',name:'NTPC'},
  {sym:'JSWSTEEL.NS',name:'JSW Steel'},
  {sym:'POWERGRID.NS',name:'Power Grid Corp'},
  {sym:'TATAMOTORS.NS',name:'Tata Motors'},
  {sym:'TATASTEEL.NS',name:'Tata Steel'},
  {sym:'ADANIENT.NS',name:'Adani Enterprises'},
  {sym:'ADANIPORTS.NS',name:'Adani Ports'},
  {sym:'ULTRACEMCO.NS',name:'UltraTech Cement'},
  {sym:'BAJAJFINSV.NS',name:'Bajaj Finserv'},
  {sym:'COALINDIA.NS',name:'Coal India'},
  {sym:'NESTLEIND.NS',name:'Nestle India'},
  {sym:'DRREDDY.NS',name:"Dr. Reddy's Labs"},
  {sym:'HINDALCO.NS',name:'Hindalco Industries'},
  {sym:'GRASIM.NS',name:'Grasim Industries'},
  {sym:'CIPLA.NS',name:'Cipla'},
  {sym:'DIVISLAB.NS',name:"Divi's Laboratories"},
  {sym:'TECHM.NS',name:'Tech Mahindra'},
  {sym:'EICHERMOT.NS',name:'Eicher Motors'},
  {sym:'BPCL.NS',name:'BPCL'},
  {sym:'BAJAJ-AUTO.NS',name:'Bajaj Auto'},
  {sym:'BRITANNIA.NS',name:'Britannia Industries'},
  {sym:'APOLLOHOSP.NS',name:'Apollo Hospitals'},
  {sym:'TATACONSUM.NS',name:'Tata Consumer'},
  {sym:'HEROMOTOCO.NS',name:'Hero MotoCorp'},
  {sym:'M&M.NS',name:'Mahindra & Mahindra'},
  {sym:'INDUSINDBK.NS',name:'IndusInd Bank'},
  {sym:'SHREECEM.NS',name:'Shree Cement'},
  {sym:'SBILIFE.NS',name:'SBI Life Insurance'},
  {sym:'HDFCLIFE.NS',name:'HDFC Life Insurance'},
  {sym:'BEL.NS',name:'Bharat Electronics'},
];

const TICKER_DATA = [
  {sym:'NIFTY 50',val:'24,350.10',chg:'+0.65%',pos:true},
  {sym:'BANKNIFTY',val:'52,140.55',chg:'+0.42%',pos:true},
  {sym:'RELIANCE',val:'2,847.50',chg:'+1.2%',pos:true},
  {sym:'TCS',val:'3,921.00',chg:'-0.4%',pos:false},
  {sym:'HDFCBANK',val:'1,654.80',chg:'+0.8%',pos:true},
  {sym:'ICICIBANK',val:'1,189.35',chg:'+1.5%',pos:true},
  {sym:'INFOSYS',val:'1,842.60',chg:'-0.9%',pos:false},
  {sym:'BHARTIARTL',val:'1,536.90',chg:'+2.1%',pos:true},
  {sym:'BAJFINANCE',val:'6,891.00',chg:'+1.8%',pos:true},
  {sym:'TITAN',val:'3,412.75',chg:'+0.9%',pos:true},
  {sym:'WIPRO',val:'542.30',chg:'-1.1%',pos:false},
  {sym:'ONGC',val:'265.80',chg:'+1.4%',pos:true},
  {sym:'MARUTI',val:'12,450.00',chg:'+0.7%',pos:true},
  {sym:'SBIN',val:'812.45',chg:'+0.6%',pos:true},
];

const DASHBOARDS = [
  { id:'nse-scanner', icon:'📡', title:'NSE Signal Scanner', status:'live', color:'#4f6ef7',
    desc:'Real-time technical analysis on all Nifty 50 stocks. RSI, MACD, Bollinger Bands & MAs combined into Buy/Sell/Hold signals with portfolio tracking & sell alerts.',
    tags:['NIFTY 50','RSI','MACD','BOLLINGER','PORTFOLIO','SELL ALERTS'], meta:'50 stocks · Updates on scan' },
  { id:'options-chain', icon:'⛓', title:'Options Chain Analyzer', status:'soon', color:'#f59e0b',
    desc:'Live NSE options chain with IV, OI buildup, PCR ratio, max pain calculation, and unusual activity scanner for Nifty & BankNifty.',
    tags:['OPTIONS','IV','OI','PCR','MAX PAIN'], meta:'NSE Derivatives' },
  { id:'sector-heatmap', icon:'🌡', title:'Sector Heatmap', status:'soon', color:'#06d6a0',
    desc:'Visual heatmap of NSE sectors — IT, Banking, Pharma, Auto, FMCG — showing momentum, relative strength and fund flow rotation.',
    tags:['SECTORS','HEATMAP','RS','ROTATION'], meta:'NSE Sectoral Indices' },
  { id:'screener', icon:'🔬', title:'Custom Stock Screener', status:'soon', color:'#8b5cf6',
    desc:'Build your own screening rules across 500+ NSE stocks. Filter by fundamentals, technicals, volume spikes, and 52-week levels.',
    tags:['SCREENER','FUNDAMENTALS','VOLUME','BREAKOUTS'], meta:'500+ NSE stocks' },
  { id:'backtester', icon:'⏪', title:'Strategy Backtester', status:'soon', color:'#14b8a6',
    desc:'Test trading strategies against historical NSE data. Get win rate, drawdown, Sharpe ratio and P&L equity curves.',
    tags:['BACKTEST','STRATEGY','SHARPE','DRAWDOWN'], meta:'5Y historical data' },
];

const TERM_LINES = [
  {t:'$ nse-scanner --mode=full --stocks=50',c:'muted'},
  {t:'Connecting to Yahoo Finance…',c:'muted'},
  {t:'✓ Data feed established',c:'green'},
  {t:'Computing RSI(14) for 50 stocks…',c:'muted'},
  {t:'Computing MACD(12,26,9)…',c:'muted'},
  {t:'Running Bollinger Bands(20,2)…',c:'muted'},
  {t:'── SIGNALS ─────────────────────',c:'muted'},
  {t:'▲ BUY   RELIANCE   strength: 78%',c:'green'},
  {t:'▼ SELL  HDFC BANK  strength: 65%',c:'red'},
  {t:'▲ BUY   INFOSYS    strength: 82%',c:'green'},
  {t:'— HOLD  TCS        strength: 51%',c:'yellow'},
  {t:'── PORTFOLIO ALERTS ─────────────',c:'muted'},
  {t:'⚠ SELL ALERT: BAJFINANCE in portfolio',c:'red'},
  {t:'✓ Scan complete. 18 BUY · 12 SELL · 20 HOLD',c:'blue'},
];

const DUR_COLORS = { intraday:'#a78bfa', swing:'#60a5fa', positional:'#34d399', longterm:'#fbbf24' };

// ════════════════════════════════════════════════════════════════
// TECHNICAL ANALYSIS ENGINE
// ════════════════════════════════════════════════════════════════
function calcSMA(prices, p) {
  return prices.map((_,i) => i < p-1 ? null : prices.slice(i-p+1,i+1).reduce((a,b)=>a+b,0)/p);
}
function calcEMA(prices, p) {
  const k = 2/(p+1); const res = []; let ema = null;
  for (let i=0;i<prices.length;i++) {
    if (ema===null) { if(i<p-1){res.push(null);continue;} ema=prices.slice(0,p).reduce((a,b)=>a+b,0)/p; }
    else ema = prices[i]*k + ema*(1-k);
    res.push(ema);
  }
  return res;
}
function calcRSI(prices, p=14) {
  if (prices.length < p+1) return null;
  let g=0,l=0;
  for (let i=1;i<=p;i++) { const d=prices[i]-prices[i-1]; if(d>0)g+=d; else l-=d; }
  let ag=g/p, al=l/p;
  for (let i=p+1;i<prices.length;i++) { const d=prices[i]-prices[i-1]; ag=(ag*(p-1)+Math.max(d,0))/p; al=(al*(p-1)+Math.max(-d,0))/p; }
  if (al===0) return 100;
  return 100-100/(1+ag/al);
}
function calcMACD(prices) {
  const e12=calcEMA(prices,12), e26=calcEMA(prices,26);
  const ml=e12.map((v,i)=>(v!==null&&e26[i]!==null)?v-e26[i]:null).filter(v=>v!==null);
  const sig=calcEMA(ml,9);
  const lm=ml[ml.length-1]??0, ls=sig[sig.length-1]??0;
  return {macd:lm, signal:ls, histogram:lm-ls};
}
function calcBB(prices,p=20,m=2) {
  if (prices.length<p) return null;
  const sl=prices.slice(-p), sma=sl.reduce((a,b)=>a+b,0)/p;
  const std=Math.sqrt(sl.reduce((a,b)=>a+(b-sma)**2,0)/p);
  return {upper:sma+m*std, middle:sma, lower:sma-m*std};
}
function calcDuration(indicators, rsi, hist, sma20, sma50, closes) {
  const sc={intraday:0,swing:0,positional:0,longterm:0};
  const rs={intraday:[],swing:[],positional:[],longterm:[]};
  const rn=parseFloat(rsi)||50, h=parseFloat(hist)||0;
  const s20=parseFloat(sma20)||0, s50=parseFloat(sma50)||0;
  const last=closes[closes.length-1];

  if(rn<30||rn>70){sc.intraday+=3;sc.swing+=2;rs.intraday.push('RSI extreme');rs.swing.push('RSI recovery');}
  else if(rn<40||rn>60){sc.swing+=2;sc.positional+=1;rs.swing.push('RSI momentum');}

  if(Math.abs(h)>2){sc.swing+=2;sc.positional+=3;rs.swing.push('MACD strong');rs.positional.push('MACD trend');}
  else if(Math.abs(h)>0){sc.swing+=1;sc.positional+=2;rs.positional.push('MACD building');}

  if(indicators.some(i=>i.label==='GOLDEN X'||i.label==='DEATH X')){sc.positional+=3;sc.longterm+=4;rs.positional.push('MA Cross');rs.longterm.push('Structural cross');}
  if(s20>0&&s50>0&&((last>s20&&last>s50)||(last<s20&&last<s50))){sc.positional+=2;sc.longterm+=1;rs.positional.push('MA alignment');}
  if(indicators.some(i=>i.label==='BB LOW'||i.label==='BB HIGH')){sc.intraday+=2;sc.swing+=3;rs.intraday.push('BB touch');rs.swing.push('BB reversion');}

  const vol=closes.slice(-10).reduce((a,v,i,ar)=>i===0?a:a+Math.abs(v-ar[i-1])/ar[i-1],0)/9;
  if(vol<0.01){sc.positional+=1;sc.longterm+=2;rs.longterm.push('Low volatility');}
  else if(vol>0.02){sc.intraday+=2;sc.swing+=1;rs.intraday.push('High volatility');}

  const best=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0];
  const tot=Object.values(sc).reduce((a,b)=>a+b,0)||1;
  const meta={
    intraday:{label:'INTRADAY',period:'1–2 days',desc:'Short-term mean reversion. RSI extreme or BB touch.',conf:sc.intraday/tot},
    swing:   {label:'SWING',   period:'3–7 days', desc:'Multi-day momentum. MACD crossover or RSI building.',conf:sc.swing/tot},
    positional:{label:'POSITIONAL',period:'2–4 weeks',desc:'Trend-following. MACD trend + MA alignment.',conf:sc.positional/tot},
    longterm:{label:'LONG TERM',period:'1–3 months',desc:'Structural shift. Golden/Death cross or MA breakout.',conf:sc.longterm/tot},
  };
  return {primary:best,label:meta[best].label,period:meta[best].period,cls:best,scores:sc,reasons:rs,all:meta};
}

function analyzeStock(closes) {
  const prices=closes.map(Number);
  if(prices.length<30) return null;
  const last=prices[prices.length-1], prev=prices[prices.length-2];
  const changeP=((last-prev)/prev)*100;
  const rsi=calcRSI(prices,14);
  const {macd,signal:ms,histogram}=calcMACD(prices);
  const s20a=calcSMA(prices,20),s50a=calcSMA(prices,50),e20a=calcEMA(prices,20);
  const sma20=s20a[s20a.length-1],sma50=s50a[s50a.length-1],ema20=e20a[e20a.length-1];
  const ps20=s20a[s20a.length-2],ps50=s50a[s50a.length-2];
  const bb=calcBB(prices,20);
  let bull=0,bear=0; const ind=[];

  if(rsi!==null){
    if(rsi<35){bull+=2;ind.push({label:'RSI OB',type:'bull'});}
    else if(rsi<45){bull+=1;ind.push({label:'RSI LOW',type:'bull'});}
    else if(rsi>65){bear+=2;ind.push({label:'RSI OB',type:'bear'});}
    else if(rsi>55){bear+=1;ind.push({label:'RSI HIGH',type:'bear'});}
    else ind.push({label:'RSI NEU',type:'neut'});
  }
  if(macd!==null){
    if(macd>ms&&macd>0){bull+=2;ind.push({label:'MACD ↑',type:'bull'});}
    else if(macd>ms){bull+=1;ind.push({label:'MACD X↑',type:'bull'});}
    else if(macd<ms&&macd<0){bear+=2;ind.push({label:'MACD ↓',type:'bear'});}
    else if(macd<ms){bear+=1;ind.push({label:'MACD X↓',type:'bear'});}
    else ind.push({label:'MACD NEU',type:'neut'});
  }
  if(sma20!==null&&sma50!==null){
    if(sma20>sma50&&ps20<=ps50){bull+=3;ind.push({label:'GOLDEN X',type:'bull'});}
    else if(sma20<sma50&&ps20>=ps50){bear+=3;ind.push({label:'DEATH X',type:'bear'});}
    else if(last>sma20&&sma20>sma50){bull+=1;ind.push({label:'ABOVE MA',type:'bull'});}
    else if(last<sma20&&sma20<sma50){bear+=1;ind.push({label:'BELOW MA',type:'bear'});}
    else ind.push({label:'MA NEU',type:'neut'});
  }
  if(bb){
    if(last<bb.lower){bull+=2;ind.push({label:'BB LOW',type:'bull'});}
    else if(last>bb.upper){bear+=2;ind.push({label:'BB HIGH',type:'bear'});}
    else if(last>bb.middle){bull+=0.5;ind.push({label:'BB MID+',type:'bull'});}
    else ind.push({label:'BB MID-',type:'bear'});
  }
  const tot=bull+bear, strength=tot>0?Math.round((bull/tot)*100):50;
  let signal='HOLD';
  if(bull>bear*1.3) signal='BUY';
  else if(bear>bull*1.3) signal='SELL';

  const rs=rsi?rsi.toFixed(1):'N/A', s20s=sma20?sma20.toFixed(2):'N/A', s50s=sma50?sma50.toFixed(2):'N/A';
  return {
    rsi:rs, macd:macd.toFixed(3), macdSignal:ms.toFixed(3), histogram:histogram.toFixed(3),
    sma20:s20s, sma50:s50s, ema20:ema20?ema20.toFixed(2):'N/A',
    bb:bb?{upper:bb.upper.toFixed(2),middle:bb.middle.toFixed(2),lower:bb.lower.toFixed(2)}:null,
    signal, strength, indicators:ind,
    changeP:changeP.toFixed(2), price:last, closes:prices.slice(-30),
    duration:calcDuration(ind,rs,histogram.toFixed(3),s20s,s50s,prices.slice(-30)),
  };
}

function genMock(stock) {
  const seed=stock.sym.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  const r=(mn,mx)=>mn+((seed*9301+49297)%233280)/233280*(mx-mn);
  const price=Math.round(r(200,4000)*100)/100, rsi=r(25,75);
  const macd=r(-5,5).toFixed(3), mSig=(parseFloat(macd)+r(-2,2)).toFixed(3);
  const hist=(parseFloat(macd)-parseFloat(mSig)).toFixed(3);
  const s20=(price*r(0.96,1.04)).toFixed(2), s50=(price*r(0.92,1.08)).toFixed(2), e20=(price*r(0.97,1.03)).toFixed(2);
  let bull=0,bear=0; const ind=[];
  if(rsi<35){bull+=2;ind.push({label:'RSI OB',type:'bull'});}
  else if(rsi>65){bear+=2;ind.push({label:'RSI OB',type:'bear'});}
  else ind.push({label:'RSI NEU',type:'neut'});
  if(parseFloat(macd)>parseFloat(mSig)){bull+=1;ind.push({label:'MACD ↑',type:'bull'});}
  else{bear+=1;ind.push({label:'MACD ↓',type:'bear'});}
  if(price>parseFloat(s20)){bull+=1;ind.push({label:'ABOVE MA',type:'bull'});}
  else{bear+=1;ind.push({label:'BELOW MA',type:'bear'});}
  ind.push({label:'BB MID',type:'neut'});
  const tot=bull+bear, strength=tot>0?Math.round((bull/tot)*100):50;
  let signal='HOLD';
  if(bull>bear*1.3) signal='BUY';
  else if(bear>bull*1.3) signal='SELL';
  const closes=Array.from({length:30},(_,i)=>price*(1+(Math.sin(i*0.4+seed)*0.05)));
  return {
    sym:stock.sym.replace('.NS',''), name:stock.name,
    price, changeP:r(-3,3).toFixed(2), rsi:rsi.toFixed(1),
    macd, macdSignal:mSig, histogram:hist, sma20:s20, sma50:s50, ema20:e20,
    bb:{upper:(price*1.05).toFixed(2),middle:price.toFixed(2),lower:(price*0.95).toFixed(2)},
    signal, strength, indicators:ind, closes,
    duration:calcDuration(ind,rsi.toFixed(1),hist,s20,s50,closes),
  };
}

async function fetchStock(sym) {
  const url=`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=1d&range=6mo`;
  const r=await fetch(`https://corsproxy.io/?${encodeURIComponent(url)}`,{signal:AbortSignal.timeout(8000)});
  const json=await r.json();
  const result=json?.chart?.result?.[0];
  if(!result) throw new Error('No data');
  const closes=result.indicators.quote[0].close.filter(v=>v!=null);
  return {closes, price:result.meta.regularMarketPrice};
}

// ════════════════════════════════════════════════════════════════
// SHARED UI COMPONENTS
// ════════════════════════════════════════════════════════════════

// Sparkline canvas
function Sparkline({prices,color,bb}) {
  const ref=useRef(null);
  useEffect(()=>{
    const c=ref.current; if(!c||!prices?.length) return;
    const ctx=c.getContext('2d'); const W=c.offsetWidth||200; const H=48;
    c.width=W; c.height=H; ctx.clearRect(0,0,W,H);
    const allV=bb?[...prices,parseFloat(bb.upper),parseFloat(bb.lower)]:prices;
    const mn=Math.min(...allV),mx=Math.max(...allV),rng=mx-mn||1;
    const y=v=>H-((v-mn)/rng)*(H-8)-4, x=i=>(i/(prices.length-1))*W;
    if(bb){
      ctx.fillStyle='rgba(79,110,247,.06)';
      ctx.fillRect(0,y(parseFloat(bb.upper)),W,y(parseFloat(bb.lower))-y(parseFloat(bb.upper)));
      [['rgba(244,63,94,.5)',bb.upper],['rgba(0,230,118,.5)',bb.lower]].forEach(([col,val])=>{
        ctx.setLineDash([3,3]); ctx.strokeStyle=col; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(0,y(parseFloat(val))); ctx.lineTo(W,y(parseFloat(val))); ctx.stroke();
      });
      ctx.setLineDash([]);
    } else {
      const g=ctx.createLinearGradient(0,0,0,H);
      g.addColorStop(0,color+'33'); g.addColorStop(1,color+'05');
      ctx.beginPath(); ctx.moveTo(x(0),H);
      prices.forEach((p,i)=>ctx.lineTo(x(i),y(p)));
      ctx.lineTo(x(prices.length-1),H); ctx.closePath();
      ctx.fillStyle=g; ctx.fill();
    }
    ctx.beginPath();
    prices.forEach((p,i)=>i===0?ctx.moveTo(x(i),y(p)):ctx.lineTo(x(i),y(p)));
    ctx.strokeStyle=color; ctx.lineWidth=1.5; ctx.stroke();
  },[prices,color,bb]);
  return <canvas ref={ref} style={{display:'block',width:'100%',height:'48px',marginTop:'6px'}}/>;
}

// Toast notification
function Toast({toast}) {
  const s={
    position:'fixed',bottom:'24px',right:'24px',zIndex:9999,
    background:'var(--s1)',border:`1px solid ${toast?.type==='buy'?'rgba(0,230,118,.3)':'rgba(244,63,94,.3)'}`,
    borderRadius:'12px',padding:'14px 18px',fontFamily:"'JetBrains Mono',monospace",
    fontSize:'11px',color:'var(--text)',letterSpacing:'.06em',
    boxShadow:'0 8px 32px rgba(0,0,0,.5)',display:'flex',alignItems:'center',gap:'10px',
    maxWidth:'320px',transform:toast?'translateY(0)':'translateY(80px)',
    opacity:toast?1:0,pointerEvents:toast?'all':'none',
    transition:'all .35s cubic-bezier(.34,1.56,.64,1)',
  };
  return <div style={s}><span style={{fontSize:'18px'}}>{toast?.icon}</span><span>{toast?.msg}</span></div>;
}

// Modal wrapper
function Modal({open,onClose,children,accentColor}) {
  if(!open) return null;
  return (
    <div onClick={onClose} style={{position:'fixed',inset:0,zIndex:500,background:'rgba(5,6,15,.85)',backdropFilter:'blur(12px)',display:'flex',alignItems:'center',justifyContent:'center',padding:'20px'}}>
      <div onClick={e=>e.stopPropagation()} style={{background:'var(--s1)',border:'1px solid var(--border)',borderRadius:'20px',padding:'28px 32px',maxWidth:'520px',width:'100%',boxShadow:'0 32px 80px rgba(0,0,0,.7)',position:'relative',animation:'modalIn .25s ease',borderTop:`3px solid ${accentColor||'var(--accent)'}`}}>
        {children}
      </div>
    </div>
  );
}

function ModalClose({onClose}) {
  return <button onClick={onClose} style={{position:'absolute',top:'14px',right:'14px',width:'28px',height:'28px',borderRadius:'50%',background:'var(--s2)',border:'1px solid var(--border)',color:'var(--muted2)',fontSize:'14px',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}>✕</button>;
}

function Btn({children,variant='ghost',onClick,style={}}) {
  const base={flex:1,padding:'11px',borderRadius:'10px',fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',fontWeight:600,letterSpacing:'.1em',cursor:'pointer',transition:'all .2s'};
  const variants={
    primary:{...base,background:'linear-gradient(135deg,var(--accent),var(--accent2))',color:'white',border:'none',boxShadow:'0 4px 16px rgba(79,110,247,.3)'},
    ghost:  {...base,background:'var(--s2)',color:'var(--muted2)',border:'1px solid var(--border)'},
    danger: {...base,background:'rgba(244,63,94,.15)',color:'var(--sell)',border:'1px solid rgba(244,63,94,.25)'},
  };
  return <button onClick={onClick} style={{...variants[variant],...style}}>{children}</button>;
}

// ════════════════════════════════════════════════════════════════
// BUY MODAL
// ════════════════════════════════════════════════════════════════
function BuyModal({stock,onClose,onConfirm}) {
  const [price,setPrice]=useState('');
  const [qty,setQty]=useState('');
  const [date,setDate]=useState(new Date().toISOString().split('T')[0]);
  useEffect(()=>{ if(stock) setPrice(stock.price.toFixed(2)); },[stock]);
  const inp={width:'100%',background:'var(--bg)',border:'1px solid var(--border2)',borderRadius:'10px',color:'var(--text)',fontFamily:"'JetBrains Mono',monospace",fontSize:'13px',padding:'10px 14px'};
  const lbl={display:'block',fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.15em',color:'var(--muted2)',marginBottom:'6px'};
  return (
    <Modal open={!!stock} onClose={onClose} accentColor="var(--accent)">
      <ModalClose onClose={onClose}/>
      <div style={{fontSize:'18px',fontWeight:700,marginBottom:'4px'}}>Log Purchase</div>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',letterSpacing:'.1em',marginBottom:'20px'}}>{stock?.sym} — {stock?.name?.toUpperCase()}</div>
      {[{l:'BUY PRICE (₹)',v:price,set:setPrice,t:'number',p:'Enter price paid…'},
        {l:'QUANTITY (shares)',v:qty,set:setQty,t:'number',p:'Number of shares…'},
        {l:'DATE OF PURCHASE',v:date,set:setDate,t:'date',p:''}
      ].map(f=>(
        <div key={f.l} style={{marginBottom:'14px'}}>
          <label style={lbl}>{f.l}</label>
          <input type={f.t} value={f.v} onChange={e=>f.set(e.target.value)} placeholder={f.p} style={inp}/>
        </div>
      ))}
      <div style={{display:'flex',gap:'10px',marginTop:'20px'}}>
        <Btn onClick={onClose}>CANCEL</Btn>
        <Btn variant="primary" onClick={()=>{ if(!price||!qty){alert('Fill in price and quantity');return;} onConfirm({price:parseFloat(price),qty:parseInt(qty),date}); }}>ADD TO PORTFOLIO</Btn>
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════
// SELL ALERT MODAL
// ════════════════════════════════════════════════════════════════
function SellAlertModal({alerts,portfolio,allData,onDismiss,onMarkAllSold}) {
  return (
    <Modal open={alerts.length>0} onClose={onDismiss} accentColor="var(--sell)">
      <ModalClose onClose={onDismiss}/>
      <div style={{fontSize:'18px',fontWeight:700,marginBottom:'4px',color:'var(--sell)'}}>⚠ Sell Alert</div>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',letterSpacing:'.1em',marginBottom:'20px'}}>THESE PORTFOLIO STOCKS NOW HAVE A SELL SIGNAL</div>
      <div style={{display:'flex',flexDirection:'column',gap:'10px',marginBottom:'20px',maxHeight:'280px',overflowY:'auto'}}>
        {alerts.map(sym=>{
          const h=portfolio[sym]; const live=allData.find(d=>d.sym===sym);
          const pnl=live?(live.price-h.buyPrice)*h.qty:0;
          const pct=h.buyPrice>0?(((live?.price||h.buyPrice)-h.buyPrice)/h.buyPrice*100).toFixed(2):'0.00';
          return (
            <div key={sym} style={{background:'rgba(244,63,94,.08)',border:'1px solid rgba(244,63,94,.2)',borderRadius:'12px',padding:'14px 16px',display:'flex',justifyContent:'space-between',alignItems:'center',gap:'12px'}}>
              <div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:'14px',color:'var(--sell)'}}>{sym}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',marginTop:'2px'}}>{h.name}</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'12px',color:'var(--text)'}}>₹{live?.price?.toFixed(2)||h.buyPrice}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',fontWeight:600,color:pnl>=0?'var(--buy)':'var(--sell)'}}>{pnl>=0?'+':''}₹{pnl.toFixed(0)} ({pct}%)</div>
                {live?.duration&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted2)',marginTop:'2px'}}>{live.duration.label} · {live.duration.period}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{display:'flex',gap:'10px'}}>
        <Btn onClick={onDismiss}>DISMISS</Btn>
        <Btn variant="danger" onClick={onMarkAllSold}>MARK ALL SOLD</Btn>
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════
// PORTFOLIO PANEL
// ════════════════════════════════════════════════════════════════
function PortfolioPanel({portfolio,allData,onRemove}) {
  const syms=Object.keys(portfolio);
  let inv=0,cur=0;
  syms.forEach(sym=>{ const h=portfolio[sym]; const live=allData.find(d=>d.sym===sym); const cp=live?live.price:h.buyPrice; inv+=h.buyPrice*h.qty; cur+=cp*h.qty; });
  const pnl=cur-inv, alerts=syms.filter(sym=>allData.find(d=>d.sym===sym)?.signal==='SELL').length;

  return (
    <div style={{background:'var(--s1)',border:'1px solid var(--border)',borderRadius:'16px',padding:'20px',marginBottom:'20px',animation:'fadeSlide .3s ease'}}>
      {/* Header */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'16px',flexWrap:'wrap',gap:'10px'}}>
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',letterSpacing:'.25em',color:'var(--accent)',textTransform:'uppercase'}}>📁 My Portfolio — Today's Buys</span>
        <div style={{display:'flex',gap:'20px',flexWrap:'wrap'}}>
          {[['HOLDINGS',syms.length,'var(--text)'],
            ['INVESTED',`₹${Math.round(inv).toLocaleString('en-IN')}`,'var(--text)'],
            ['CURRENT',`₹${Math.round(cur).toLocaleString('en-IN')}`,'var(--text)'],
            ['P&L',`${pnl>=0?'+':''}₹${Math.round(pnl).toLocaleString('en-IN')}`,pnl>=0?'var(--buy)':'var(--sell)'],
            ['SELL ALERTS',alerts,'var(--sell)'],
          ].map(([l,v,c])=>(
            <div key={l} style={{display:'flex',flexDirection:'column',gap:'2px'}}>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted2)',letterSpacing:'.1em'}}>{l}</span>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:600,color:c,fontSize:'12px'}}>{v}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Cards */}
      {syms.length===0
        ? <div style={{textAlign:'center',padding:'24px',fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',color:'var(--muted)',letterSpacing:'.08em'}}>No stocks added yet. Click "+ BUY" next to any stock in the table.</div>
        : <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:'10px'}}>
          {syms.map(sym=>{
            const h=portfolio[sym]; const live=allData.find(d=>d.sym===sym);
            const isSell=live?.signal==='SELL', cp=live?live.price:h.buyPrice;
            const spnl=(cp-h.buyPrice)*h.qty, spct=((spnl/(h.buyPrice*h.qty))*100).toFixed(2);
            return (
              <div key={sym} style={{background:isSell?'rgba(244,63,94,.06)':'var(--s2)',border:`1px solid ${isSell?'rgba(244,63,94,.4)':'var(--border)'}`,borderRadius:'12px',padding:'13px 14px',position:'relative',overflow:'hidden'}}>
                {isSell&&<div style={{position:'absolute',top:0,right:0,background:'var(--sell)',color:'white',fontFamily:"'JetBrains Mono',monospace",fontSize:'8px',fontWeight:700,letterSpacing:'.1em',padding:'3px 8px',borderRadius:'0 0 0 8px'}}>SELL SIGNAL</div>}
                <button onClick={()=>onRemove(sym)} style={{position:'absolute',top:'10px',right:'10px',width:'20px',height:'20px',borderRadius:'50%',background:'rgba(255,255,255,.05)',border:'1px solid var(--border)',color:'var(--muted2)',fontSize:'11px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center'}}>✕</button>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:'14px',marginBottom:'2px'}}>{sym}</div>
                <div style={{fontSize:'10px',color:'var(--muted2)',fontFamily:"'JetBrains Mono',monospace",marginBottom:'10px'}}>{h.name}</div>
                {[['Buy Price',`₹${parseFloat(h.buyPrice).toFixed(2)}`],['Qty',`${h.qty} shares`],['Date',h.date||'Today'],['Current',`₹${parseFloat(cp).toFixed(2)}`],
                  ['Signal',live?.signal||'—']
                ].map(([k,v])=>(
                  <div key={k} style={{display:'flex',justifyContent:'space-between',marginBottom:'4px'}}>
                    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted2)'}}>{k}</span>
                    <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',fontWeight:600,color:k==='Signal'?(v==='BUY'?'var(--buy)':v==='SELL'?'var(--sell)':'var(--hold)'):'var(--text)'}}>{v}</span>
                  </div>
                ))}
                <div style={{display:'flex',justifyContent:'space-between',marginTop:'8px',paddingTop:'8px',borderTop:'1px solid var(--border)',fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:'13px'}}>
                  <span style={{color:spnl>=0?'var(--buy)':'var(--sell)'}}>{spnl>=0?'+':''}₹{spnl.toFixed(0)}</span>
                  <span style={{color:spnl>=0?'var(--buy)':'var(--sell)',fontSize:'11px'}}>{spnl>=0?'+':''}{spct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      }
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// EXPANDED DETAIL ROW
// ════════════════════════════════════════════════════════════════
function DetailPanel({d}) {
  const rsiN=parseFloat(d.rsi);
  const rc=rsiN<40?'var(--buy)':rsiN>60?'var(--sell)':'var(--muted2)';
  const mc=parseFloat(d.histogram)>0?'var(--buy)':'var(--sell)';

  const Card=({title,rows,sparkColor,sparkBB})=>(
    <div style={{background:'var(--s1)',border:'1px solid var(--border)',borderRadius:'12px',padding:'14px 16px'}}>
      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.2em',color:'var(--accent)',textTransform:'uppercase',marginBottom:'10px'}}>{title}</div>
      {rows.map(([k,v,c])=>(
        <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'4px 0',borderBottom:'1px solid var(--border)'}}>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)'}}>{k}</span>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',fontWeight:600,color:c||'var(--text)'}}>{v}</span>
        </div>
      ))}
      <Sparkline prices={d.closes} color={sparkColor} bb={sparkBB}/>
    </div>
  );

  return (
    <div style={{padding:'20px 24px',background:'var(--s3)',borderTop:'1px solid var(--border)',display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'16px'}}>
      <Card title="RSI (14)" sparkColor="var(--accent)"
        rows={[['RSI Value',d.rsi,rc],['Condition',rsiN<30?'Oversold':rsiN>70?'Overbought':rsiN<45?'Weak':'Strong',rc],['Signal',rsiN<40?'BUY':rsiN>60?'SELL':'HOLD',rc]]}/>
      <Card title="MACD (12,26,9)" sparkColor={mc}
        rows={[['MACD',d.macd,mc],['Signal Line',d.macdSignal,'var(--text)'],['Histogram',`${parseFloat(d.histogram)>0?'▲':'▼'} ${d.histogram}`,mc]]}/>
      <Card title="Moving Averages" sparkColor="var(--hold)"
        rows={[['SMA 20',`₹${d.sma20}`,parseFloat(d.price)>parseFloat(d.sma20)?'var(--buy)':'var(--sell)'],['SMA 50',`₹${d.sma50}`,parseFloat(d.price)>parseFloat(d.sma50)?'var(--buy)':'var(--sell)'],['EMA 20',`₹${d.ema20}`,parseFloat(d.price)>parseFloat(d.ema20)?'var(--buy)':'var(--sell)']]}/>
      <Card title="Bollinger Bands" sparkColor="var(--hold)" sparkBB={d.bb||undefined}
        rows={d.bb?[['Upper',`₹${d.bb.upper}`,'var(--sell)'],['Middle',`₹${d.bb.middle}`,'var(--muted2)'],['Lower',`₹${d.bb.lower}`,'var(--buy)']]:[['-','Insufficient data','var(--muted2)'],['-','—','var(--muted2)'],['-','—','var(--muted2)']]}/>

      {/* Duration — full width */}
      <div style={{gridColumn:'span 4',background:'var(--s1)',border:'1px solid var(--border)',borderRadius:'12px',padding:'16px 20px'}}>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.2em',color:'var(--accent)',textTransform:'uppercase',marginBottom:'12px'}}>⏱ SIGNAL DURATION ANALYSIS — How long is this signal valid?</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'12px'}}>
          {Object.entries(d.duration.all).map(([key,meta])=>{
            const isActive=key===d.duration.primary;
            const col=DUR_COLORS[key];
            const tot=Object.values(d.duration.scores).reduce((a,b)=>a+b,0)||1;
            const pct=Math.round((d.duration.scores[key]/tot)*100);
            const reasons=d.duration.reasons[key]||[];
            return (
              <div key={key} style={{background:'var(--s2)',border:`1px solid ${isActive?'var(--accent)':'var(--border)'}`,borderRadius:'10px',padding:'12px 14px',position:'relative',overflow:'hidden'}}>
                {isActive&&<div style={{position:'absolute',top:0,left:0,right:0,height:'2px',background:'linear-gradient(90deg,var(--accent),var(--accent2))'}}/>}
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.18em',color:'var(--muted2)',textTransform:'uppercase',marginBottom:'6px'}}>{isActive?'★ PRIMARY · ':''}{meta.label}</div>
                <div style={{fontSize:'15px',fontWeight:700,color:isActive?col:'var(--muted2)',marginBottom:'4px'}}>{meta.period}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted)',lineHeight:1.5,marginBottom:'8px'}}>{meta.desc}</div>
                <div style={{display:'flex',flexWrap:'wrap',gap:'4px',marginBottom:'8px'}}>
                  {(reasons.length?reasons:['No triggers']).map(r=><span key={r} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'8px',padding:'2px 6px',borderRadius:'4px',background:'rgba(255,255,255,.04)',color:'var(--muted2)'}}>{r}</span>)}
                </div>
                <div style={{display:'flex',alignItems:'center',gap:'6px'}}>
                  <div style={{height:'3px',flex:1,background:'var(--border)',borderRadius:'3px',overflow:'hidden'}}>
                    <div style={{height:'100%',width:`${pct}%`,background:col,borderRadius:'3px'}}/>
                  </div>
                  <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'8px',color:'var(--muted2)'}}>{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// NSE SCANNER PAGE
// ════════════════════════════════════════════════════════════════
function ScannerPage({onBack}) {
  const [allData,setAllData]=useState([]);
  const [scanning,setScanning]=useState(false);
  const [progress,setProgress]=useState('Initializing…');
  const [filter,setFilter]=useState('ALL');
  const [sort,setSort]=useState('strength');
  const [search,setSearch]=useState('');
  const [expanded,setExpanded]=useState(null);
  const [portfolio,setPortfolio]=useState(()=>{ try{return JSON.parse(localStorage.getItem('nse_portfolio')||'{}')}catch{return{}}});
  const [portOpen,setPortOpen]=useState(false);
  const [buyTarget,setBuyTarget]=useState(null);
  const [sellAlerts,setSellAlerts]=useState([]);
  const [showSellModal,setShowSellModal]=useState(false);
  const [toast,setToast]=useState(null);
  const [lastUpdated,setLastUpdated]=useState('');

  const savePort=useCallback(p=>{ setPortfolio(p); try{localStorage.setItem('nse_portfolio',JSON.stringify(p))}catch{} },[]);
  const showToast=useCallback((icon,msg,type='buy')=>{ setToast({icon,msg,type}); setTimeout(()=>setToast(null),3200); },[]);

  const runScan=useCallback(async()=>{
    setScanning(true); setAllData([]); setExpanded(null);
    const res=[];
    for(let i=0;i<NIFTY50.length;i++){
      const s=NIFTY50[i];
      setProgress(`Fetching ${s.sym.replace('.NS','')} (${i+1}/${NIFTY50.length})…`);
      try{
        const {closes,price}=await fetchStock(s.sym);
        const a=analyzeStock(closes);
        if(a) res.push({sym:s.sym.replace('.NS',''),name:s.name,price:a.price||price,...a});
      }catch{ res.push(genMock(s)); }
      await new Promise(r=>setTimeout(r,120));
    }
    setAllData(res); setScanning(false);
    const now=new Date();
    setLastUpdated(`UPDATED ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`);
    const alerts=Object.keys(portfolio).filter(sym=>res.find(d=>d.sym===sym)?.signal==='SELL');
    if(alerts.length){ setSellAlerts(alerts); setTimeout(()=>setShowSellModal(true),700); }
  },[portfolio]);

  useEffect(()=>{ runScan(); },[]);

  const filtered=allData
    .filter(d=>(filter==='ALL'||d.signal===filter)&&(!search||d.sym.toLowerCase().includes(search.toLowerCase())||d.name.toLowerCase().includes(search.toLowerCase())))
    .sort((a,b)=>sort==='strength'?b.strength-a.strength:sort==='change'?parseFloat(b.changeP)-parseFloat(a.changeP):parseFloat(a.rsi)-parseFloat(b.rsi));

  const counts={BUY:allData.filter(d=>d.signal==='BUY').length,SELL:allData.filter(d=>d.signal==='SELL').length,HOLD:allData.filter(d=>d.signal==='HOLD').length};
  const portSyms=Object.keys(portfolio);
  const portAlerts=portSyms.filter(sym=>allData.find(d=>d.sym===sym)?.signal==='SELL').length;

  const sigColor=s=>s==='BUY'?'var(--buy)':s==='SELL'?'var(--sell)':'var(--hold)';
  const durColor=c=>DUR_COLORS[c]||'var(--muted2)';

  return (
    <div style={{background:'var(--bg)',minHeight:'100vh'}}>
      {/* Loading */}
      {scanning&&(
        <div style={{position:'fixed',inset:0,zIndex:1000,background:'rgba(5,6,15,.93)',backdropFilter:'blur(8px)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'16px'}}>
          <div style={{width:'48px',height:'48px',border:'2px solid var(--border)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin .8s linear infinite'}}/>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'12px',letterSpacing:'.2em',color:'var(--muted2)'}}>NSE SIGNAL SCANNER</div>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',color:'var(--accent)'}}>{progress}</div>
        </div>
      )}

      {/* Header */}
      <header style={{position:'sticky',top:0,zIndex:100,background:'rgba(5,6,15,.92)',backdropFilter:'blur(20px)',borderBottom:'1px solid var(--border)',padding:'0 32px',height:'60px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'16px'}}>
        <div style={{display:'flex',alignItems:'center',gap:'14px'}}>
          <button onClick={onBack} style={{background:'rgba(255,255,255,.05)',border:'1px solid var(--border)',borderRadius:'8px',color:'var(--muted2)',padding:'6px 14px',cursor:'pointer',fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',letterSpacing:'.1em',whiteSpace:'nowrap'}}>← HOME</button>
          <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
            <div style={{width:'32px',height:'32px',background:'linear-gradient(135deg,var(--accent),var(--accent2))',borderRadius:'8px',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,color:'white',fontFamily:"'JetBrains Mono',monospace",boxShadow:'0 4px 16px rgba(79,110,247,.35)',flexShrink:0}}>N</div>
            <div>
              <div style={{fontWeight:700,fontSize:'15px'}}>NSE Signal Scanner</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',letterSpacing:'.15em'}}>NIFTY 50 · TECHNICAL ANALYSIS</div>
            </div>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'16px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'6px',fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',letterSpacing:'.12em'}}>
            <div style={{width:'6px',height:'6px',borderRadius:'50%',background:'var(--buy)',boxShadow:'0 0 8px var(--buy)',animation:'pulse 2s infinite'}}/>
            {lastUpdated||'LIVE DATA'}
          </div>
          <button onClick={runScan} disabled={scanning} style={{background:'linear-gradient(135deg,var(--accent),var(--accent2))',border:'none',borderRadius:'10px',color:'white',fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',fontWeight:600,letterSpacing:'.12em',padding:'8px 20px',cursor:scanning?'not-allowed':'pointer',opacity:scanning?.5:1,boxShadow:'0 4px 20px rgba(79,110,247,.3)',whiteSpace:'nowrap'}}>↻ RE-SCAN</button>
        </div>
      </header>

      <main style={{maxWidth:'1400px',margin:'0 auto',padding:'28px 24px'}}>
        {/* Summary */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'12px',marginBottom:'24px'}}>
          {[
            {l:'Strong Buy',v:counts.BUY,sub:`${allData.length?Math.round(counts.BUY/allData.length*100):0}% bullish`,c:'var(--buy)',t:'var(--buy)'},
            {l:'Strong Sell',v:counts.SELL,sub:`${allData.length?Math.round(counts.SELL/allData.length*100):0}% bearish`,c:'var(--sell)',t:'var(--sell)'},
            {l:'Hold / Neutral',v:counts.HOLD,sub:`${allData.length?Math.round(counts.HOLD/allData.length*100):0}% neutral`,c:'var(--hold)',t:'var(--hold)'},
            {l:'Scanned',v:allData.length,sub:`${allData.length} stocks analyzed`,c:'var(--text)',t:'linear-gradient(90deg,var(--accent),var(--accent2))'},
          ].map(c=>(
            <div key={c.l} style={{background:'var(--s1)',border:'1px solid var(--border)',borderRadius:'14px',padding:'16px 20px',position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:0,left:0,right:0,height:'2px',background:c.t}}/>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.2em',color:'var(--muted2)',textTransform:'uppercase',marginBottom:'8px'}}>{c.l}</div>
              <div style={{fontSize:'28px',fontWeight:800,lineHeight:1,marginBottom:'4px',color:c.c}}>{c.v||'—'}</div>
              <div style={{fontSize:'11px',color:'var(--muted)',fontFamily:"'JetBrains Mono',monospace"}}>{c.sub}</div>
            </div>
          ))}
        </div>

        {/* Portfolio panel */}
        {portOpen&&<PortfolioPanel portfolio={{...portfolio}} allData={allData} onRemove={sym=>{const p={...portfolio};delete p[sym];savePort(p);showToast('🗑',`${sym} removed`,'sell');}}/>}

        {/* Filters */}
        <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'20px',flexWrap:'wrap'}}>
          {[['ALL','ALL'],['BUY','▲ BUY'],['SELL','▼ SELL'],['HOLD','— HOLD']].map(([f,label])=>{
            const active=filter===f;
            const activeColor=f==='BUY'?'var(--buy)':f==='SELL'?'var(--sell)':f==='HOLD'?'var(--hold)':'var(--accent)';
            return (
              <button key={f} onClick={()=>setFilter(f)} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',letterSpacing:'.1em',padding:'6px 14px',borderRadius:'8px',cursor:'pointer',border:`1px solid ${active?activeColor:'var(--border2)'}`,background:active?`${activeColor}22`:'var(--s1)',color:active?activeColor:'var(--muted2)',transition:'all .2s'}}>{label}</button>
            );
          })}
          <div style={{width:'1px',height:'24px',background:'var(--border)',margin:'0 4px'}}/>
          {[['strength','Strength'],['change','Change%'],['rsi','RSI']].map(([s,l])=>(
            <button key={s} onClick={()=>setSort(s)} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',letterSpacing:'.1em',padding:'6px 14px',borderRadius:'8px',cursor:'pointer',border:`1px solid ${sort===s?'var(--accent)':'var(--border2)'}`,background:sort===s?'rgba(79,110,247,.15)':'var(--s1)',color:sort===s?'#60a5fa':'var(--muted2)',transition:'all .2s'}}>Sort: {l}</button>
          ))}
          <button onClick={()=>setPortOpen(o=>!o)} style={{display:'flex',alignItems:'center',gap:'6px',fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',letterSpacing:'.1em',padding:'6px 14px',borderRadius:'8px',cursor:'pointer',border:`1px solid ${portOpen?'var(--accent)':'var(--border2)'}`,background:portOpen?'rgba(79,110,247,.15)':'var(--s1)',color:portOpen?'#60a5fa':'var(--muted2)',transition:'all .2s'}}>
            📁 MY PORTFOLIO
            {portSyms.length>0&&<span style={{background:'var(--accent)',color:'white',borderRadius:'10px',padding:'1px 6px',fontSize:'9px',fontWeight:700}}>{portSyms.length}</span>}
            {portAlerts>0&&<span style={{background:'var(--sell)',color:'white',borderRadius:'10px',padding:'1px 6px',fontSize:'9px',fontWeight:700}}>{portAlerts} SELL</span>}
          </button>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search symbol…" style={{marginLeft:'auto',background:'var(--s1)',border:'1px solid var(--border2)',borderRadius:'8px',padding:'6px 12px',fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',color:'var(--text)',width:'180px'}}/>
        </div>

        {/* Table */}
        <div style={{background:'var(--s1)',border:'1px solid var(--border)',borderRadius:'16px',overflow:'hidden',overflowX:'auto'}}>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead>
              <tr style={{background:'var(--s2)',borderBottom:'1px solid var(--border)'}}>
                {['Symbol','Price (₹)','Change','Signal','Strength','Duration','RSI','MACD','Indicators','Action'].map(h=>(
                  <th key={h} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.18em',color:'var(--muted2)',textTransform:'uppercase',padding:'12px 16px',textAlign:'left',whiteSpace:'nowrap'}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length===0&&(
                <tr><td colSpan={10} style={{textAlign:'center',padding:'60px',fontFamily:"'JetBrains Mono',monospace",fontSize:'12px',color:'var(--muted)',letterSpacing:'.1em'}}>
                  {allData.length===0?'Click RE-SCAN to load signals':'No stocks match the filter'}
                </td></tr>
              )}
              {filtered.map(d=>{
                const owned=portfolio.hasOwnProperty(d.sym);
                const isSellRow=owned&&d.signal==='SELL';
                const sc=sigColor(d.signal);
                const dc=durColor(d.duration.cls);
                const isExp=expanded===d.sym;
                return (
                  <Fragment key={d.sym}>
                    <tr className={`td-row-hover${isSellRow?' td-row-sell':owned?' td-row-buy':''}`}
                      onClick={()=>setExpanded(isExp?null:d.sym)}
                      style={{borderBottom:'1px solid var(--border)',cursor:'pointer',transition:'background .15s'}}>
                      <td style={{padding:'13px 16px'}}>
                        <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:600,fontSize:'13px'}}>{d.sym}</div>
                        <div style={{fontSize:'10px',color:'var(--muted2)',fontFamily:"'JetBrains Mono',monospace"}}>{d.name}</div>
                      </td>
                      <td style={{padding:'13px 16px',fontFamily:"'JetBrains Mono',monospace",fontWeight:600,fontSize:'14px'}}>₹{parseFloat(d.price).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</td>
                      <td style={{padding:'13px 16px',fontFamily:"'JetBrains Mono',monospace",fontSize:'12px',color:parseFloat(d.changeP)>=0?'var(--buy)':'var(--sell)'}}>{parseFloat(d.changeP)>=0?'+':''}{d.changeP}%</td>
                      <td style={{padding:'13px 16px'}}>
                        <span style={{display:'inline-flex',alignItems:'center',gap:'6px',padding:'5px 12px',borderRadius:'8px',fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',fontWeight:600,letterSpacing:'.08em',background:`${sc}1e`,color:sc,border:`1px solid ${sc}40`}}>
                          <span style={{width:'6px',height:'6px',borderRadius:'50%',background:sc,boxShadow:`0 0 6px ${sc}`,flexShrink:0}}/>
                          {d.signal}
                        </span>
                      </td>
                      <td style={{padding:'13px 16px'}}>
                        <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                          <div style={{width:'60px',height:'4px',background:'var(--border)',borderRadius:'4px',overflow:'hidden'}}><div style={{height:'100%',width:`${d.strength}%`,background:sc,borderRadius:'4px',transition:'width .5s'}}/></div>
                          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)'}}>{d.strength}%</span>
                        </div>
                      </td>
                      <td style={{padding:'13px 16px'}}>
                        <div style={{display:'inline-flex',alignItems:'center',gap:'5px',padding:'3px 9px',borderRadius:'6px',fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',fontWeight:600,letterSpacing:'.1em',background:`${dc}26`,color:dc,border:`1px solid ${dc}40`,whiteSpace:'nowrap'}}>{d.duration.label}</div>
                        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted2)',marginTop:'3px'}}>{d.duration.period}</div>
                      </td>
                      <td style={{padding:'13px 16px',fontFamily:"'JetBrains Mono',monospace",fontSize:'12px',color:parseFloat(d.rsi)<40?'var(--buy)':parseFloat(d.rsi)>60?'var(--sell)':'var(--muted2)'}}>{d.rsi}</td>
                      <td style={{padding:'13px 16px',fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',color:parseFloat(d.histogram)>0?'var(--buy)':'var(--sell)'}}>{parseFloat(d.histogram)>0?'▲':'▼'} {Math.abs(parseFloat(d.histogram)).toFixed(3)}</td>
                      <td style={{padding:'13px 16px'}}>
                        <div style={{display:'flex',gap:'4px',flexWrap:'wrap'}}>
                          {d.indicators.slice(0,4).map(p=>(
                            <span key={p.label} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',padding:'2px 7px',borderRadius:'5px',letterSpacing:'.06em',background:p.type==='bull'?'rgba(0,230,118,.12)':p.type==='bear'?'rgba(244,63,94,.12)':'rgba(255,255,255,.06)',color:p.type==='bull'?'var(--buy)':p.type==='bear'?'var(--sell)':'var(--muted2)'}}>{p.label}</span>
                          ))}
                        </div>
                      </td>
                      <td style={{padding:'13px 16px'}} onClick={e=>e.stopPropagation()}>
                        <button onClick={()=>{ if(owned){if(window.confirm(`Remove ${d.sym} from portfolio?`)){const p={...portfolio};delete p[d.sym];savePort(p);showToast('🗑',`${d.sym} removed`,'sell');}}else{setBuyTarget(d);}}} style={{display:'inline-flex',alignItems:'center',gap:'5px',padding:'5px 11px',borderRadius:'8px',fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',fontWeight:600,letterSpacing:'.08em',border:owned?'1px solid rgba(0,230,118,.3)':'1px solid rgba(79,110,247,.3)',background:owned?'rgba(0,230,118,.1)':'rgba(79,110,247,.1)',color:owned?'var(--buy)':'#60a5fa',cursor:'pointer',whiteSpace:'nowrap'}}>
                          {owned?'✓ OWNED':'+ BUY'}
                        </button>
                      </td>
                    </tr>
                    {isExp&&(
                      <tr key={`${d.sym}-detail`}>
                        <td colSpan={10} style={{padding:0}}><DetailPanel d={d}/></td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{marginTop:'20px',background:'rgba(245,158,11,.06)',border:'1px solid rgba(245,158,11,.2)',borderRadius:'10px',padding:'12px 16px',fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'rgba(245,158,11,.7)',lineHeight:1.6,letterSpacing:'.04em'}}>
          ⚠ DISCLAIMER: For educational and informational purposes only. Not SEBI-registered investment advice. Signals are generated using standard technical analysis on publicly available data. Always do your own research before making investment decisions.
        </div>
      </main>

      <BuyModal stock={buyTarget} onClose={()=>setBuyTarget(null)} onConfirm={({price,qty,date})=>{
        const p={...portfolio,[buyTarget.sym]:{name:buyTarget.name,buyPrice:price,qty,date,currentPrice:buyTarget.price}};
        savePort(p); setBuyTarget(null); showToast('✅',`${buyTarget.sym} added to portfolio`,'buy'); setPortOpen(true);
        const al=Object.keys(p).filter(sym=>allData.find(d=>d.sym===sym)?.signal==='SELL');
        if(al.length){setSellAlerts(al);setTimeout(()=>setShowSellModal(true),600);}
      }}/>
      <SellAlertModal alerts={sellAlerts} portfolio={portfolio} allData={allData} onDismiss={()=>setShowSellModal(false)} onMarkAllSold={()=>{
        const p={...portfolio}; sellAlerts.forEach(sym=>delete p[sym]); savePort(p); setShowSellModal(false); showToast('✅','Sell positions cleared','sell');
      }}/>
      <Toast toast={toast}/>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// TERMINAL ANIMATION (home page)
// ════════════════════════════════════════════════════════════════
function Terminal() {
  const [lines,setLines]=useState([]);
  const [cursor,setCursor]=useState(false);
  const bodyRef=useRef(null);

  const run=useCallback(()=>{
    setLines([]); setCursor(false);
    TERM_LINES.forEach((line,i)=>{
      setTimeout(()=>{
        setLines(p=>[...p,line]);
        if(bodyRef.current) bodyRef.current.scrollTop=bodyRef.current.scrollHeight;
        if(i===TERM_LINES.length-1) setTimeout(()=>{ setCursor(true); setTimeout(run,3000); },1000);
      },250+i*420);
    });
  },[]);
  useEffect(()=>{ run(); },[]);

  const col={muted:'var(--muted)',green:'#4ade80',blue:'#60a5fa',red:'#f87171',yellow:'#fbbf24'};
  return (
    <div style={{background:'var(--s1)',border:'1px solid var(--border)',borderRadius:'20px',overflow:'hidden',boxShadow:'0 24px 80px rgba(0,0,0,.7)',position:'relative'}}>
      <div style={{position:'absolute',top:0,left:0,right:0,height:'1px',background:'linear-gradient(90deg,transparent,var(--accent),var(--accent2),transparent)'}}/>
      <div style={{background:'var(--s2)',borderBottom:'1px solid var(--border)',padding:'12px 16px',display:'flex',alignItems:'center',gap:'8px'}}>
        {['#ff5f57','#febc2e','#28c840'].map(c=><div key={c} style={{width:'10px',height:'10px',borderRadius:'50%',background:c}}/>)}
        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',letterSpacing:'.12em',marginLeft:'8px'}}>nse-signal-scanner — live</span>
      </div>
      <div ref={bodyRef} style={{padding:'20px',minHeight:'280px',maxHeight:'320px',overflowY:'auto'}}>
        {lines.map((l,i)=><div key={i} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',lineHeight:1.9,color:col[l.c]||'var(--muted2)'}}>{l.t}</div>)}
        {cursor&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',lineHeight:1.9,color:'var(--muted)'}}>$ <span style={{display:'inline-block',width:'8px',height:'13px',background:'var(--accent)',borderRadius:'1px',animation:'blink 1s step-end infinite',verticalAlign:'middle'}}/></div>}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// HOME PAGE
// ════════════════════════════════════════════════════════════════
function HomePage({onNavigate}) {
  const [time,setTime]=useState('');
  const [mktOpen,setMktOpen]=useState(false);

  useEffect(()=>{
    const tick=()=>{
      const ist=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}));
      setTime(`${String(ist.getHours()).padStart(2,'0')}:${String(ist.getMinutes()).padStart(2,'0')}:${String(ist.getSeconds()).padStart(2,'0')} IST`);
      const d=ist.getDay(),t=ist.getHours()*100+ist.getMinutes();
      setMktOpen(d>=1&&d<=5&&t>=915&&t<1530);
    };
    tick(); const id=setInterval(tick,1000); return()=>clearInterval(id);
  },[]);

  const [hoveredTile,setHoveredTile]=useState(null);

  return (
    <div style={{background:'var(--bg)',minHeight:'100vh',overflowX:'hidden'}}>
      {/* Bg orbs */}
      <div style={{position:'fixed',inset:0,zIndex:0,pointerEvents:'none',overflow:'hidden'}}>
        {[{bg:'rgba(79,110,247,.06)',top:'-200px',left:'-200px',delay:'0s'},
          {bg:'rgba(139,92,246,.05)',bottom:'-100px',right:'-100px',delay:'-6s'},
          {bg:'rgba(6,214,160,.04)',top:'40%',left:'45%',delay:'-12s'}
        ].map((o,i)=><div key={i} style={{position:'absolute',width:'600px',height:'600px',borderRadius:'50%',filter:'blur(120px)',background:o.bg,top:o.top,left:o.left,bottom:o.bottom,right:o.right,animation:`orbFloat 18s ease-in-out infinite`,animationDelay:o.delay}}/>)}
        <div style={{position:'fixed',inset:0,backgroundImage:'linear-gradient(rgba(79,110,247,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(79,110,247,.03) 1px,transparent 1px)',backgroundSize:'60px 60px',maskImage:'radial-gradient(ellipse 80% 80% at 50% 50%,black 40%,transparent 100%)',WebkitMaskImage:'radial-gradient(ellipse 80% 80% at 50% 50%,black 40%,transparent 100%)'}}/>
      </div>

      {/* Navbar */}
      <nav style={{position:'sticky',top:0,zIndex:100,background:'rgba(5,6,15,.88)',backdropFilter:'blur(24px)',borderBottom:'1px solid var(--border)',padding:'0 48px',height:'64px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
          <div style={{width:'36px',height:'36px',background:'linear-gradient(135deg,var(--accent),var(--accent2))',borderRadius:'10px',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontFamily:"'JetBrains Mono',monospace",fontSize:'15px',color:'white',boxShadow:'0 4px 20px rgba(79,110,247,.4)',flexShrink:0}}>T</div>
          <div>
            <div style={{fontSize:'17px',fontWeight:700}}>TradeDesk</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted2)',letterSpacing:'.2em'}}>PERSONAL TRADING SUITE</div>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:'20px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'6px',fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',padding:'5px 12px',borderRadius:'20px',border:'1px solid var(--border2)',background:'var(--s1)',color:mktOpen?'var(--accent3)':'var(--muted2)'}}>
            <div style={{width:'6px',height:'6px',borderRadius:'50%',background:mktOpen?'var(--accent3)':'var(--muted2)',boxShadow:mktOpen?'0 0 8px var(--accent3)':undefined,animation:mktOpen?'pulse 2s infinite':undefined}}/>
            {mktOpen?'NSE OPEN':'NSE CLOSED'}
          </div>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',color:'var(--muted2)',letterSpacing:'.1em'}}>{time}</div>
        </div>
      </nav>

      {/* Hero */}
      <section style={{position:'relative',zIndex:1,maxWidth:'1300px',margin:'0 auto',padding:'100px 48px 80px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:'60px',alignItems:'center'}}>
        <div>
          <div style={{display:'inline-flex',alignItems:'center',gap:'8px',fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',letterSpacing:'.22em',color:'var(--accent)',border:'1px solid rgba(79,110,247,.25)',background:'rgba(79,110,247,.08)',padding:'5px 14px',borderRadius:'20px',marginBottom:'24px',textTransform:'uppercase'}}>
            <div style={{width:'5px',height:'5px',background:'var(--accent)',borderRadius:'50%',boxShadow:'0 0 6px var(--accent)'}}/>
            Personal Trading Intelligence Platform
          </div>
          <h1 style={{fontFamily:"'Instrument Serif',serif",fontSize:'clamp(40px,5.5vw,66px)',lineHeight:1.05,letterSpacing:'-.02em',marginBottom:'8px'}}>
            Your edge in<br/>
            <span style={{fontStyle:'italic',background:'linear-gradient(135deg,var(--accent),var(--accent2))',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'}}>Indian markets</span>
          </h1>
          <p style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'13px',color:'var(--muted2)',lineHeight:1.7,letterSpacing:'.03em',marginTop:'20px',marginBottom:'36px',maxWidth:'440px'}}>
            A suite of technical analysis tools for NSE & BSE. Scan signals, track your portfolio, and make data-driven decisions — all on your own hardware.
          </p>
          <div style={{display:'flex',gap:'12px',flexWrap:'wrap'}}>
            <button onClick={()=>onNavigate('nse-scanner')} style={{display:'inline-flex',alignItems:'center',gap:'8px',background:'linear-gradient(135deg,var(--accent),var(--accent2))',color:'white',border:'none',borderRadius:'12px',fontFamily:"'JetBrains Mono',monospace",fontSize:'12px',fontWeight:600,letterSpacing:'.1em',padding:'13px 24px',cursor:'pointer',boxShadow:'0 6px 24px rgba(79,110,247,.35)'}}>Open Dashboards →</button>
            <button onClick={()=>document.getElementById('dashboards')?.scrollIntoView({behavior:'smooth'})} style={{display:'inline-flex',alignItems:'center',gap:'8px',background:'transparent',color:'var(--muted2)',border:'1px solid var(--border2)',borderRadius:'12px',fontFamily:"'JetBrains Mono',monospace",fontSize:'12px',letterSpacing:'.1em',padding:'13px 24px',cursor:'pointer'}}>View All Tools</button>
          </div>
          <div style={{display:'flex',gap:'28px',marginTop:'44px',flexWrap:'wrap'}}>
            {[['50','NIFTY STOCKS'],['4','INDICATORS'],['Live','SIGNAL FEED'],['Self','HOSTED']].map(([v,l])=>(
              <div key={l} style={{display:'flex',flexDirection:'column',gap:'4px',position:'relative',paddingLeft:'16px'}}>
                <div style={{position:'absolute',left:0,top:'4px',bottom:'4px',width:'2px',background:'linear-gradient(to bottom,var(--accent),var(--accent2))',borderRadius:'2px'}}/>
                <span style={{fontSize:'22px',fontWeight:800}}>{v}</span>
                <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted2)',letterSpacing:'.15em'}}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <Terminal/>
      </section>

      {/* Ticker */}
      <div style={{position:'relative',zIndex:1,background:'var(--s1)',borderTop:'1px solid var(--border)',borderBottom:'1px solid var(--border)',overflow:'hidden',padding:'10px 0',marginBottom:'80px'}}>
        <div style={{display:'flex',animation:'ticker 40s linear infinite',width:'max-content'}}>
          {[...TICKER_DATA,...TICKER_DATA].map((t,i)=>(
            <div key={i} style={{display:'flex',alignItems:'center',gap:'8px',padding:'0 28px',borderRight:'1px solid var(--border)',whiteSpace:'nowrap'}}>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',fontWeight:600}}>{t.sym}</span>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',color:'var(--muted2)'}}>₹{t.val}</span>
              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:t.pos?'#4ade80':'#f87171'}}>{t.chg}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Dashboards */}
      <section id="dashboards" style={{position:'relative',zIndex:1,maxWidth:'1300px',margin:'0 auto',padding:'0 48px 80px'}}>
        <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',marginBottom:'32px',borderBottom:'1px solid var(--border)',paddingBottom:'20px',flexWrap:'wrap',gap:'12px'}}>
          <div>
            <div style={{fontSize:'28px',fontWeight:700}}>Dashboards</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',letterSpacing:'.15em',marginTop:'4px'}}>SELECT A TOOL TO LAUNCH · MORE COMING SOON</div>
          </div>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.15em',color:'var(--accent)',border:'1px solid rgba(79,110,247,.2)',background:'rgba(79,110,247,.07)',padding:'4px 12px',borderRadius:'20px'}}>1 LIVE · 4 COMING SOON</div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(310px,1fr))',gap:'20px'}}>
          {DASHBOARDS.map(d=>{
            const isLive=d.status==='live';
            const hov=hoveredTile===d.id&&isLive;
            return (
              <div key={d.id}
                onClick={()=>isLive&&onNavigate(d.id)}
                onMouseEnter={()=>setHoveredTile(d.id)}
                onMouseLeave={()=>setHoveredTile(null)}
                style={{background:'var(--s1)',border:`1px solid ${hov?d.color:'var(--border)'}`,borderRadius:'20px',padding:'28px',position:'relative',overflow:'hidden',cursor:isLive?'pointer':'default',opacity:isLive?1:.55,transform:hov?'translateY(-4px)':'',boxShadow:hov?`0 16px 48px ${d.color}28`:'',transition:'all .25s cubic-bezier(.34,1.56,.64,1)'}}>
                {/* Accent top line */}
                <div style={{position:'absolute',top:0,left:0,right:0,height:'2px',background:`linear-gradient(90deg,${d.color},${d.color}88)`,opacity:hov?1:0,transition:'opacity .25s'}}/>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:'18px'}}>
                  <div style={{width:'48px',height:'48px',borderRadius:'14px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'22px',background:`${d.color}22`,border:`1px solid ${d.color}40`,transition:'transform .2s',transform:hov?'scale(1.1) rotate(-3deg)':''}}>{d.icon}</div>
                  <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',letterSpacing:'.14em',padding:'4px 10px',borderRadius:'20px',background:isLive?'rgba(6,214,160,.12)':'rgba(107,111,154,.12)',color:isLive?'var(--accent3)':'var(--muted2)',border:`1px solid ${isLive?'rgba(6,214,160,.25)':'var(--border2)'}`,whiteSpace:'nowrap'}}>{isLive?'● LIVE':'COMING SOON'}</span>
                </div>
                <div style={{fontSize:'18px',fontWeight:700,marginBottom:'6px',lineHeight:1.2}}>{d.title}</div>
                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted2)',lineHeight:1.7,letterSpacing:'.03em',marginBottom:'18px'}}>{d.desc}</div>
                <div style={{display:'flex',gap:'6px',flexWrap:'wrap',marginBottom:'20px'}}>
                  {d.tags.map(t=><span key={t} style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'8px',letterSpacing:'.1em',padding:'3px 8px',borderRadius:'5px',background:'rgba(255,255,255,.04)',color:'var(--muted2)',border:'1px solid var(--border)'}}>{t}</span>)}
                </div>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',paddingTop:'16px',borderTop:'1px solid var(--border)'}}>
                  <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted)',letterSpacing:'.08em'}}>{d.meta}</span>
                  <div style={{width:'32px',height:'32px',borderRadius:'8px',background:hov?d.color:'var(--s2)',border:`1px solid ${hov?d.color:'var(--border2)'}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'14px',color:hov?'white':'var(--muted2)',transition:'all .2s',transform:hov?'translateX(2px)':''}}>→</div>
                </div>
              </div>
            );
          })}
          {/* Add new tile */}
          <div style={{border:'1px dashed var(--border2)',borderRadius:'20px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:'12px',padding:'40px 28px',opacity:.4,minHeight:'200px'}}>
            <div style={{width:'48px',height:'48px',borderRadius:'14px',border:'1.5px dashed var(--border2)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'22px',color:'var(--muted)'}}>+</div>
            <div style={{fontSize:'15px',fontWeight:600,color:'var(--muted2)'}}>Add New Dashboard</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'10px',color:'var(--muted)',letterSpacing:'.06em',lineHeight:1.6,textAlign:'center'}}>Build your next scanner and register it in the DASHBOARDS config.</div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{position:'relative',zIndex:1,borderTop:'1px solid var(--border)',padding:'32px 48px',maxWidth:'1300px',margin:'0 auto',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'16px'}}>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'11px',color:'var(--muted2)',letterSpacing:'.1em'}}>TRADEDESK · PERSONAL TRADING SUITE · SELF-HOSTED</div>
        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:'9px',color:'var(--muted)',letterSpacing:'.05em',lineHeight:1.6,maxWidth:'500px',textAlign:'right'}}>⚠ For personal educational use only. Not SEBI-registered investment advice. All signals are algorithmically generated from public data. Verify independently before trading.</div>
      </footer>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// ROOT APP — Client-side router
// ════════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState('home');
  const navigate = useCallback(id => { setPage(id); window.scrollTo(0,0); }, []);

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: GLOBAL_CSS}}/>
      {page === 'nse-scanner'
        ? <ScannerPage onBack={() => navigate('home')}/>
        : <HomePage onNavigate={navigate}/>
      }
    </>
  );
}
