const express=require("express"),fs=require("fs"),path=require("path");
const axios=require("axios"),cheerio=require("cheerio"),cors=require("cors");
const app=express();app.use(cors());app.use(express.json());
const DATA="data.json",PORT=process.env.PORT||3000;
const ADMIN_USER="sharun",ADMIN_PASS="adminlgsharun123";

let cache=new Map();const TTL=5*60*1000;
if(!fs.existsSync(DATA)) fs.writeFileSync(DATA,JSON.stringify({ids:[]},null,2));
const read=()=>JSON.parse(fs.readFileSync(DATA));const write=d=>fs.writeFileSync(DATA,JSON.stringify(d,null,2));

async function dp(u){
 if(cache.has(u)&&Date.now()-cache.get(u).t<TTL) return cache.get(u).i;
 try{
   let r=await axios.get(`https://www.instagram.com/${u}/`,{headers:{'User-Agent':'Mozilla'}});
   let $=cheerio.load(r.data);let img=$('meta[property="og:image"]').attr("content");
   cache.set(u,{i:img,t:Date.now()});return img;
 }catch{return null;}
}

app.get("/api/ids",async(req,res)=>{
 let out=[];for(let x of read().ids){out.push({username:x.username,pic:await dp(x.username)});}res.json(out)
});

function auth(req,res,next){
 let a=req.headers.authorization;if(!a) return res.status(401).end();
 let [u,p]=Buffer.from(a.split(" ")[1],'base64').toString().split(":");
 if(u===ADMIN_USER&&p===ADMIN_PASS) return next();res.status(403).end();
}

app.post("/api/ids",auth,(req,res)=>{
 let u=req.body.username.trim();let d=read();
 if(d.ids.find(x=>x.username.toLowerCase()==u.toLowerCase())) return res.json({error:"exists"});
 d.ids.push({username:u});write(d);res.json({added:u});
});

app.delete("/api/ids/:u",auth,(req,res)=>{
 let d=read();let U=req.params.u.toLowerCase();
 d.ids=d.ids.filter(x=>x.username.toLowerCase()!=U);write(d);res.json({deleted:U});
});

app.listen(PORT,()=>console.log("Running",PORT));
