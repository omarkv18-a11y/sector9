const TEX={};
function mkTex(fn){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');fn(g);return c;}
TEX.w1=mkTex(g=>{g.fillStyle='#334155';g.fillRect(0,0,64,64);g.fillStyle='#475569';g.fillRect(2,2,60,28);g.fillRect(2,34,60,28);g.fillStyle='#38bdf8';g.fillRect(6,14,52,3);g.fillStyle='#1e293b';g.fillRect(0,30,64,4);});
TEX.w2=mkTex(g=>{g.fillStyle='#3f3f46';g.fillRect(0,0,64,64);g.fillStyle='#eab308';for(let i=-64;i<64;i+=16){g.beginPath();g.moveTo(i,64);g.lineTo(i+8,64);g.lineTo(i+24,48);g.lineTo(i+16,48);g.fill();}g.fillStyle='#52525b';g.fillRect(4,4,56,40);g.fillStyle='#f97316';g.fillRect(10,12,44,6);});
TEX.gen0=mkTex(g=>{g.fillStyle='#1e293b';g.fillRect(0,0,64,64);g.fillStyle='#ef4444';g.fillRect(14,12,36,40);g.fillStyle='#0f172a';g.fillRect(20,18,24,28);g.fillStyle='#fca5a5';g.fillRect(24,22,16,6);});
TEX.gen1=mkTex(g=>{g.fillStyle='#1e293b';g.fillRect(0,0,64,64);g.fillStyle='#22c55e';g.fillRect(14,12,36,40);g.fillStyle='#bbf7d0';g.fillRect(20,18,24,28);});
TEX.rid=mkTex(g=>{g.fillStyle='#1e293b';g.fillRect(0,0,64,64);g.fillStyle='#0284c7';g.fillRect(10,10,44,34);g.fillStyle='#bae6fd';g.fillRect(15,16,28,3);g.fillRect(15,24,34,3);g.fillRect(15,32,20,3);});
TEX.quiz=mkTex(g=>{g.fillStyle='#1e293b';g.fillRect(0,0,64,64);g.fillStyle='#7c3aed';g.fillRect(10,10,44,34);g.fillStyle='#facc15';g.font='bold 22px sans-serif';g.fillText('?3',20,35);});
TEX.door0=mkTex(g=>{g.fillStyle='#450a0a';g.fillRect(0,0,64,64);g.strokeStyle='#ef4444';g.lineWidth=4;g.strokeRect(6,4,52,58);g.fillStyle='#ef4444';g.fillRect(16,28,32,8);});
TEX.door1=mkTex(g=>{g.fillStyle='#052e16';g.fillRect(0,0,64,64);g.strokeStyle='#22c55e';g.lineWidth=4;g.strokeRect(6,4,52,58);g.fillStyle='#4ade80';g.fillRect(16,28,32,8);});
TEX.core=mkTex(g=>{g.fillStyle='#0284c7';g.beginPath();g.arc(32,36,16,0,7);g.fill();g.fillStyle='#38bdf8';g.beginPath();g.arc(32,36,10,0,7);g.fill();g.fillStyle='#e0f2fe';g.fillRect(28,26,8,20);});
TEX.med=mkTex(g=>{g.fillStyle='#f8fafc';g.fillRect(16,22,32,26);g.fillStyle='#ef4444';g.fillRect(29,26,6,18);g.fillRect(23,32,18,6);});
TEX.m1=mkTex(g=>{g.fillStyle='#18181b';g.beginPath();g.arc(32,26,16,0,7);g.fill();g.fillRect(18,26,28,34);g.fillStyle='#ef4444';g.fillRect(22,22,7,5);g.fillRect(35,22,7,5);g.fillStyle='#f97316';g.fillRect(24,38,16,4);});
TEX.m2=mkTex(g=>{g.fillStyle='#311042';g.beginPath();g.arc(32,24,15,0,7);g.fill();g.fillRect(16,24,32,36);g.fillStyle='#facc15';g.beginPath();g.arc(25,22,4,0,7);g.arc(39,22,4,0,7);g.fill();g.fillStyle='#a855f7';g.fillRect(22,34,20,6);});
