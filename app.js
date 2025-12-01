const API="https://instagram-id-views.onrender.com",USER="sharun",PASS="adminlgsharun123";
const $=x=>document.getElementById(x);

async function load(){
 let r=await fetch(API+"/api/ids");let j=await r.json();
 $("list").innerHTML="";j.forEach(x=>{
  $("list").innerHTML+=`
  <li class=card>
   <a href="https://instagram.com/${x.username}" target=_blank class=row>
     <img src="${x.pic||"https://i.imgur.com/OV3D9aq.png"}" class=dp>
     @${x.username}
   </a>
   <button class=del onclick="delUser('${x.username}')">❌</button>
  </li>`;
 });
}

async function delUser(u){
 if(!confirm("Delete "+u+"?"))return;
 let a='Basic '+btoa(`${USER}:${PASS}`);
 await fetch(API+"/api/ids/"+u,{method:"DELETE",headers:{Authorization:a}});
 load();
}

document.addEventListener("DOMContentLoaded",()=>{
 $("add").onsubmit=async e=>{
  e.preventDefault();let v=$("id").value.trim();if(!v)return;
  let a='Basic '+btoa(`${USER}:${PASS}`);
  await fetch(API+"/api/ids",{method:"POST",headers:{Authorization:a,"Content-Type":"application/json"},body:JSON.stringify({username:v})});
  $("id").value="";load();
 };
 load();
});
