// O plano Hobby da Vercel aceita no máximo 12 funções por deploy: cada arquivo em api/ (fora de _lib) conta uma.
const fs=require('fs'),path=require('path');
const dir=path.join(process.env.REPO||path.join(__dirname,'..'),'api');
const fns=fs.readdirSync(dir).filter(f=>/\.(js|mjs|ts)$/.test(f)&&fs.statSync(path.join(dir,f)).isFile());
let falhas=0;
const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
ok(fns.length<=12,'funções em api/: '+fns.length+' de no máximo 12 (Hobby): '+fns.join(', '));
const cfg=JSON.parse(fs.readFileSync(path.join(dir,'..','vercel.json'),'utf8'));
ok(Object.keys(cfg.functions||{}).every(k=>fs.existsSync(path.join(dir,'..',k))),'vercel.json só configura arquivos que existem');
console.log(falhas?'FALHAS: '+falhas:'TUDO OK');process.exit(falhas?1:0);
