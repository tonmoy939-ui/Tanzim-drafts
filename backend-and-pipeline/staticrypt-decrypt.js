const fs=require('fs'); const L='/home/box/.local/lib/node_modules/staticrypt/lib/';
const ce=require(L+'cryptoEngine.js'); const codec=require(L+'codec.js').init(ce);
(async()=>{ const [inp,out]=process.argv.slice(2); const h=fs.readFileSync(inp,'utf8');
 const m=h.match(/staticryptConfig\s*=\s*(\{[\s\S]*?\})\s*[;,\n]/); const cfg=JSON.parse(m[1]);
 const pw=fs.readFileSync('/workspace/.private/board_pw','utf8').trim();
 const salt=cfg.staticryptSaltUniqueVariableName; const hp=await ce.hashPassword(pw,salt);
 const r=await codec.decode(cfg.staticryptEncryptedMsgUniqueVariableName,hp,salt);
 if(!r.success){console.log('fail');process.exit(1);} fs.writeFileSync(out,r.decoded); console.log('ok',r.decoded.length); })();
