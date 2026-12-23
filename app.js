const DATA_FILES={heroes:"heroes.json",items:"items.json",runes:"runes.json",spells:"spells.json",enchantments:"enchantments.json",modes:"modes.json"};
const fallback={
 heroes:[
  {id:"valhein",name:"Valhein",classes:["Xạ thủ"],lanes:["Đường Rồng (AD)"],image:"",},
  {id:"krixi",name:"Krixi",classes:["Pháp sư"],lanes:["Đường giữa"],image:""},
  {id:"arthur",name:"Arthur",classes:["Đấu sĩ","Đỡ đòn"],lanes:["Caesar Lane"],image:""},
  {id:"butterfly",name:"Butterfly",classes:["Sát thủ"],lanes:["Đi rừng"],image:""},
  {id:"alice",name:"Alice",classes:["Trợ thủ"],lanes:["Trợ thủ"],image:""}
 ],items:[{name:"Kiếm ngắn",category:"Công vật lý"},{name:"Giày kiên cường",category:"Giày"},{name:"Giáp hộ mệnh",category:"Thủ"}],
 runes:[{name:"Ngọc Đỏ"},{name:"Ngọc Tím"},{name:"Ngọc Xanh"}],
 spells:[{name:"Tốc biến"},{name:"Trừng trị"},{name:"Bộc phá"},{name:"Cấp cứu"},{name:"Thanh tẩy"},{name:"Tốc hành"}],
 enchantments:[{name:"Tháp quang minh"},{name:"Vực hỗn mang"},{name:"Rừng nguyên sinh"},{name:"Thành khởi nguyên"}],
 modes:[{name:"Đấu thường 5v5"},{name:"Đấu hạng"},{name:"Đấu 3v3"},{name:"Đấu móc"}]
};
const lanes=["Caesar Lane","Đi rừng","Đường giữa","Đường Rồng (AD)","Trợ thủ"];
const classes=["Đấu sĩ","Pháp sư","Xạ thủ","Sát thủ","Đỡ đòn","Trợ thủ"];
const buildRules=["Full sát thương","Full chống chịu","Chí mạng","Tốc đánh","Xuyên giáp / xuyên phép","Hút máu","Tốc chạy","Build hỗn hợp","Build bình thường"];
const challenges=["Không được mua giày","Không được dùng chiêu cuối","Không biến về chủ động","Không dùng Trừng Trị","Không lên chí mạng","Chỉ lên trang bị sát thương","Người khác chọn phép bổ trợ","Không bán trang bị đã mua","Giữ nguyên trang bị đầu tiên đến phút 8","Không có thử thách"];
const wheelDefs=[
 {id:"lane",name:"RANDOM LANE",items:lanes},
 {id:"class",name:"RANDOM CLASS",items:classes},
 {id:"hero",name:"RANDOM HERO",items:[]},
 {id:"build",name:"RANDOM BUILD",items:buildRules},
 {id:"item",name:"RANDOM ITEM",items:[]},
 {id:"spell",name:"RANDOM SPELL",items:[]},
 {id:"rune",name:"RANDOM ARCANA",items:[]},
 {id:"enchantment",name:"RANDOM ENCHANTMENT",items:[]},
 {id:"challenge",name:"RANDOM CHALLENGE",items:challenges},
 {id:"mode",name:"RANDOM MODE",items:[]}
];
const state={data:{...fallback},current:0,rotation:0,spinning:false,players:["Quang","Đạt","Kiệt"],results:[],history:JSON.parse(localStorage.getItem("aov-randomizer-history")||"[]"),wheelOutcomes:{},usedHeroes:new Set()};
const $=s=>document.querySelector(s);
const norm=(v)=>Array.isArray(v)?v:(v&&typeof v==="object"?Object.values(v).filter(x=>x&&typeof x==="object"):[]);
const getName=x=>typeof x==="string"?x:(x?.name||x?.title||x?.name_vi||x?.vn_name||"Không rõ");
const getImage=x=>typeof x==="object"?(x.image||x.image_url||x.icon||x.icon_url||x.thumb||x.thumbnail||""):"";
const getClasses=x=>{let v=x.classes||x.class||x.roles||x.role||x.types||[];if(typeof v==="string")v=v.split(/[,/|]/).map(s=>s.trim());return Array.isArray(v)?v:[]};
const getLanes=x=>{let v=x.lanes||x.lane||x.positions||[];if(typeof v==="string")v=v.split(/[,/|]/).map(s=>s.trim());return Array.isArray(v)?v:[]};
function random(arr){return arr[Math.floor(Math.random()*arr.length)]}
function toast(s){let el=$("#toast");el.textContent=s;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function playerNames(){return $$("#players input").map((el,i)=>el.value.trim()||["Quang","Đạt","Kiệt"][i])}
async function loadData(show=false){
 let data={...fallback},ok=0;
 await Promise.all(Object.entries(DATA_FILES).map(async([key,file])=>{try{let r=await fetch("./data/"+file+"?v="+Date.now(),{cache:"no-store"});if(!r.ok)throw Error(r.status);let j=await r.json();let arr=norm(j);if(arr.length){data[key]=arr;ok++}}catch(e){console.info("Dùng dữ liệu dự phòng cho",file)}}));
 state.data=data;
 wheelDefs.find(x=>x.id==="hero").items=data.heroes.map(getName);
 wheelDefs.find(x=>x.id==="item").items=data.items.map(getName);
 wheelDefs.find(x=>x.id==="spell").items=data.spells.map(getName);
 wheelDefs.find(x=>x.id==="rune").items=data.runes.map(getName);
 wheelDefs.find(x=>x.id==="enchantment").items=data.enchantments.map(getName);
 wheelDefs.find(x=>x.id==="mode").items=data.modes.map(getName);
 for(const w of wheelDefs)if(!w.items.length)w.items=["Chưa có dữ liệu"];
 $("#heroCount").textContent=data.heroes.length;$("#itemCount").textContent=data.items.length;$("#runeCount").textContent=data.runes.length;$("#spellCount").textContent=data.spells.length;
 $("#dataStatus").textContent=ok?"Đã tải dữ liệu cục bộ":"Dữ liệu mẫu";$("#statusDot").style.background=ok?"#5bd6a0":"#e9b75a";$("#dataPill").textContent=ok?"SYNCED":"SAMPLE";
 renderTabs();drawWheel();renderLibrary();
 if(show)toast("Đã tải lại dữ liệu từ thư mục data/.");
}
function activeItems(){const w=wheelDefs[state.current];if(w.id==="hero"&&state.wheelOutcomes.class&&$("#smartMode").checked){let pool=state.data.heroes.filter(h=>getClasses(h).includes(state.wheelOutcomes.class));if(state.wheelOutcomes.lane)pool=pool.filter(h=>!getLanes(h).length||getLanes(h).includes(state.wheelOutcomes.lane));return pool.length?pool.map(getName):["Không có tướng phù hợp — kiểm tra dữ liệu"]}return w.items}
function renderTabs(){$("#wheelTabs").innerHTML=wheelDefs.map((w,i)=>`<button class="wheel-tab ${i===state.current?"active":""}" data-index="${i}"><small>${String(i+1).padStart(2,"0")}</small><b>${w.name.replace("RANDOM ","")}</b></button>`).join("");$$(".wheel-tab").forEach(b=>b.onclick=()=>{state.current=+b.dataset.index;drawWheel();renderTabs()})}
function drawWheel(){let c=$("#wheel"),ctx=c.getContext("2d"),items=activeItems(),n=Math.max(items.length,1),cx=300,cy=300,r=280;ctx.clearRect(0,0,600,600);let colors=["#a86f2c","#27384b","#8c3941","#384c48","#5b477b","#a17a39","#30465a","#743d58"];for(let i=0;i<n;i++){let a0=state.rotation+i*2*Math.PI/n,a1=state.rotation+(i+1)*2*Math.PI/n;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,a0,a1);ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();ctx.strokeStyle="#f2d18a";ctx.lineWidth=2;ctx.stroke();ctx.save();ctx.translate(cx,cy);ctx.rotate((a0+a1)/2);ctx.textAlign="right";ctx.fillStyle="#fff";ctx.font=`700 ${Math.max(11,Math.min(17,180/n))}px Inter`;let label=String(items[i]);if(label.length>21)label=label.slice(0,19)+"…";ctx.fillText(label,r-23,5);ctx.restore()}ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="#e9b75a";ctx.lineWidth=7;ctx.stroke();let w=wheelDefs[state.current];$("#wheelTitle").textContent=String(state.current+1).padStart(2,"0")+" · "+w.name;$("#wheelStep").textContent=(state.current+1)+" / "+wheelDefs.length;$("#wheelResult").textContent=state.wheelOutcomes[w.id]||"SẴN SÀNG QUAY";$("#wheelHint").textContent=w.id==="hero"&&state.wheelOutcomes.class?`Đã lọc theo chất tướng: ${state.wheelOutcomes.class}`:`${items.length} lựa chọn trong vòng quay`}
function spinWheel(index,fast=false){if(state.spinning)return Promise.resolve(null);state.current=index;renderTabs();drawWheel();let items=activeItems();if(!items.length||items[0].startsWith("Không có tướng phù hợp")){toast("Không có tướng hợp lệ. Kiểm tra dữ liệu class/lane.");return Promise.resolve(null)}state.spinning=true;$("#spinCurrent").disabled=true;let chosenIndex=Math.floor(Math.random()*items.length);let n=items.length;let target=-Math.PI/2-(chosenIndex+.5)*2*Math.PI/n;let start=state.rotation;let delta=((target-start)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)+Math.PI*2*(5+Math.floor(Math.random()*3));let begin=performance.now(),duration=fast?420:1900;return new Promise(resolve=>{function frame(now){let p=Math.min(1,(now-begin)/duration),ease=1-Math.pow(1-p,4);state.rotation=start+delta*ease;drawWheel();if(p<1)requestAnimationFrame(frame);else{state.rotation=target;drawWheel();state.spinning=false;$("#spinCurrent").disabled=false;let chosen=items[chosenIndex];let id=wheelDefs[index].id;state.wheelOutcomes[id]=chosen;$("#wheelResult").textContent=chosen;$("#wheelHint").textContent="Kết quả đã được ghi nhận";resolve(chosen)}}requestAnimationFrame(frame)})}
function findHero(name){return state.data.heroes.find(h=>getName(h)===name)}
function chooseHeroFor(lane,cls,used){let pool=state.data.heroes.filter(h=>getClasses(h).includes(cls));if($("#smartMode").checked)pool=pool.filter(h=>!getLanes(h).length||getLanes(h).includes(lane));if($("#noRepeat").checked)pool=pool.filter(h=>!used.has(getName(h)));if(!pool.length)pool=state.data.heroes.filter(h=>getClasses(h).includes(cls)&&!used.has(getName(h)));if(!pool.length)pool=state.data.heroes.filter(h=>!used.has(getName(h)));return pool.length?random(pool):random(state.data.heroes)}
async function randomizeAll(){
 if(state.spinning)return;
 state.results=[];state.usedHeroes=new Set();
 $("#matchResults").innerHTML='<div class="empty">Đang quay lần lượt: lane → chất tướng → lọc tướng → tướng → các luật phụ…</div>';
 const names=playerNames(),per=$("#perPlayer").checked;
 for(let i=0;i<(per?names.length:1);i++){
  const player=names[i%names.length];state.wheelOutcomes={};
  const lane=await spinWheel(0,true);
  const cls=await spinWheel(1,true);
  const hero=await spinWheel(2,true);
  if(!lane||!cls||!hero||String(hero).startsWith("Không có tướng phù hợp")){
   toast("Không tìm thấy tướng khớp lane + chất tướng. Kiểm tra data/heroes.json.");
   state.results=[];$("#matchResults").innerHTML='<div class="empty">Không có tướng phù hợp với tổ hợp lane và class. Hãy cập nhật metadata trong data/heroes.json hoặc tắt Smart Random.</div>';return;
  }
  state.usedHeroes.add(hero);
  const picker=names[(i+names.length-1)%names.length];
  const build=await spinWheel(3,true);
  const item=await spinWheel(4,true);
  const spell=await spinWheel(5,true);
  const rune=await spinWheel(6,true);
  const enchantment=await spinWheel(7,true);
  let challenge=await spinWheel(8,true);
  if(!$("#wild").checked)challenge="Không có thử thách";
  const mode=await spinWheel(9,true);
  state.results.push({player,lane,cls,hero,build,item,spell,rune,enchantment,challenge,mode,picker:$("#pickerMode").value==="assigned"?`${picker} chọn cho ${player}`:"Website random"});
 }
 renderResults();saveHistory();toast("Đã tạo xong kết quả cho cả nhóm!");
}
function renderResults(){let date=new Date();$("#matchDate").textContent=date.toLocaleString("vi-VN");$("#matchResults").innerHTML=state.results.map(r=>{let img=getImage(r.hero);return `<article class="result-card"><h3>${escapeHtml(r.player)}</h3><div class="hero-result">${img?`<img src="${escapeAttr(img)}" alt="">`:`<div class="avatar">⚔</div>`}<div><b>${escapeHtml(getName(r.hero))}</b><small>${escapeHtml(r.lane)} · ${escapeHtml(r.cls)}</small></div></div>${r.picker?`<div class="result-line"><b>Người chọn:</b> ${escapeHtml(r.picker)}</div>`:""}<div class="result-line"><b>Build:</b> ${escapeHtml(r.build)}</div><div class="result-line"><b>Trang bị:</b> ${escapeHtml(r.item)}</div><div class="result-line"><b>Phép:</b> ${escapeHtml(r.spell)}</div><div class="result-line"><b>Ngọc:</b> ${escapeHtml(r.rune)}</div><div class="result-line"><b>Phù hiệu:</b> ${escapeHtml(r.enchantment)}</div><div class="result-line"><b>Thử thách:</b> ${escapeHtml(r.challenge)}</div><div class="result-line"><b>Chế độ:</b> ${escapeHtml(r.mode)}</div></article>`}).join("");}
function saveHistory(){let entry={date:new Date().toISOString(),results:state.results};state.history.unshift(entry);state.history=state.history.slice(0,20);localStorage.setItem("aov-randomizer-history",JSON.stringify(state.history));renderHistory()}
function renderHistory(){$("#historyList").innerHTML=state.history.length?state.history.map((h,i)=>`<div class="history-entry"><b>Trận ${state.history.length-i} · ${h.results.map(r=>r.player+": "+getName(r.hero)).join(" / ")}</b><small>${new Date(h.date).toLocaleString("vi-VN")}</small></div>`).join(""):'<span class="muted">Chưa có trận nào.</span>'}
function renderLibrary(){let type=$("#libraryType").value,term=$("#search").value.toLowerCase(),arr=state.data[type]||[];let filtered=arr.filter(x=>getName(x).toLowerCase().includes(term));$("#libraryCount").textContent=`Hiển thị ${filtered.length} / ${arr.length} mục`;$("#libraryGrid").innerHTML=filtered.slice(0,120).map(x=>{let im=getImage(x);let sub=getClasses(x).join(" · ")||x.category||x.type||"";return `<article class="library-card">${im?`<img loading="lazy" src="${escapeAttr(im)}" alt="">`:`<div class="placeholder-art">AOV</div>`}<div><b>${escapeHtml(getName(x))}</b><small>${escapeHtml(sub)}</small></div></article>`}).join("")||'<div class="empty">Không tìm thấy dữ liệu.</div>'}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}function escapeAttr(s){return escapeHtml(s)}
function reset(){state.wheelOutcomes={};state.results=[];$("#matchResults").innerHTML='<div class="empty">Đã xóa kết quả. Nhấn QUAY TẤT CẢ để bắt đầu lại.</div>';drawWheel();toast("Đã xóa kết quả hiện tại.")}
function init(){let saved=JSON.parse(localStorage.getItem("aov-randomizer-players")||"null");if(saved&&saved.length===3)$$("#players input").forEach((x,i)=>x.value=saved[i]);$$("#players input").forEach(x=>x.addEventListener("input",()=>localStorage.setItem("aov-randomizer-players",JSON.stringify(playerNames()))));$("#spinCurrent").onclick=()=>spinWheel(state.current);$("#spinAll").onclick=randomizeAll;$("#quickAll").onclick=randomizeAll;$("#prevWheel").onclick=()=>{state.current=(state.current+wheelDefs.length-1)%wheelDefs.length;renderTabs();drawWheel()};$("#nextWheel").onclick=()=>{state.current=(state.current+1)%wheelDefs.length;renderTabs();drawWheel()};$("#clearResult").onclick=reset;$("#refreshData").onclick=()=>loadData(true);$("#clearHistory").onclick=()=>{state.history=[];localStorage.removeItem("aov-randomizer-history");renderHistory()};$("#libraryType").onchange=renderLibrary;$("#search").oninput=renderLibrary;$("#jumpLibrary").onclick=()=>$("#library").scrollIntoView({behavior:"smooth"});renderHistory();loadData();}init();
