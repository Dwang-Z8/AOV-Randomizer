/* AOV Randomizer v1.2 - fixed local JSON loader + 10 dependent wheels */
const FILES = {
  heroes: "heroes.json", items: "items.json",
  spells: "spells.json", seasons: "seasons.json", updates: "updates.json"
};
const SAMPLE = {
  heroes: [
    {id:"valhein",name:"Valhein",classes:["Xạ thủ"],lanes:["Đường Rồng (AD)"]},
    {id:"krixi",name:"Krixi",classes:["Pháp sư"],lanes:["Đường giữa"]},
    {id:"arthur",name:"Arthur",classes:["Đấu sĩ","Đỡ đòn"],lanes:["Caesar Lane"]},
    {id:"butterfly",name:"Butterfly",classes:["Sát thủ"],lanes:["Đi rừng"]},
    {id:"alice",name:"Alice",classes:["Trợ thủ"],lanes:["Trợ thủ"]},
    {id:"thane",name:"Thane",classes:["Đỡ đòn","Trợ thủ"],lanes:["Trợ thủ","Caesar Lane"]},
    {id:"violet",name:"Violet",classes:["Xạ thủ"],lanes:["Đường Rồng (AD)"]},
    {id:"raz",name:"Raz",classes:["Pháp sư","Sát thủ"],lanes:["Đường giữa","Đi rừng"]},
    {id:"lubu",name:"Lữ Bố",classes:["Đấu sĩ"],lanes:["Caesar Lane","Đi rừng"]},
    {id:"zephys",name:"Zephys",classes:["Đấu sĩ","Sát thủ"],lanes:["Đi rừng","Caesar Lane"]}
  ],
  items:["Thánh kiếm","Kiếm Muramasa","Nanh Fenrir","Giáp hộ mệnh","Khiên thất truyền","Giày kiên cường","Trượng bùng nổ","Sách thánh"].map(name=>({name})),
  runes:["Ngọc Đỏ III","Ngọc Tím III","Ngọc Xanh III"].map(name=>({name})),
  spells:["Tốc biến","Trừng trị","Bộc phá","Cấp cứu","Thanh tẩy","Tốc hành","Gầm thét","Ngất ngư"].map(name=>({name})),
  enchantments:["Tháp quang minh","Vực hỗn mang","Rừng nguyên sinh","Thành khởi nguyên"].map(name=>({name})),
  modes:["5v5 PVP – Bình Nguyên Vô Tận","5v5 ARAM – Hỗn loạn đường giữa","1v1 PVP – Thành phố đen","3v3 PVP – Đấu trường bộ ba"].map(name=>({name})),
  seasons:["Thử thách theo mùa","Chế độ sự kiện đang mở","Ưu tiên nội dung phiên bản mới"].map(name=>({name})),
  updates:[{name:"Thông tin cập nhật chính thức",official_url:"https://lienquan.garena.vn/"}]
};
const LANES=["Caesar Lane","Đi rừng","Đường giữa","Đường Rồng (AD)","Trợ thủ"];
const CLASSES=["Đấu sĩ","Pháp sư","Xạ thủ","Sát thủ","Đỡ đòn","Trợ thủ"];
const BUILDS=["Full sát thương","Full chống chịu","Chí mạng","Tốc đánh","Xuyên giáp / xuyên phép","Hút máu","Tốc chạy","Build hỗn hợp","Build bình thường"];
const CHALLENGES=["Không được mua giày","Không được dùng chiêu cuối","Không biến về chủ động","Không dùng Trừng Trị","Không lên chí mạng","Chỉ lên trang bị sát thương","Người khác chọn phép bổ trợ","Không bán trang bị đã mua","Giữ nguyên trang bị đầu tiên đến phút 8","Không có thử thách"];
const WHEELS=[
  {id:"lane",title:"RANDOM LANE",items:LANES},
  {id:"class",title:"RANDOM CLASS",items:CLASSES},
  {id:"hero",title:"RANDOM HERO",items:[]},
  {id:"build",title:"RANDOM BUILD",items:BUILDS},
  {id:"item",title:"RANDOM ITEM",items:[]},
  {id:"spell",title:"RANDOM SPELL",items:[]},
  {id:"challenge",title:"RANDOM CHALLENGE",items:CHALLENGES},
  {id:"season",title:"RANDOM SEASONAL",items:[]}
];
const S={data:{...SAMPLE},current:0,rotation:0,busy:false,out:{},results:[],history:[],usedLanes:new Set(),batchMode:false};
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const list=v=>Array.isArray(v)?v:(v&&typeof v==="object"?Object.values(v).filter(x=>x&&typeof x==="object"):[]);
const nm=x=>typeof x==="string"?x:(x?.name||x?.title||x?.name_vi||x?.vn_name||"Không rõ");
const img=x=>typeof x==="object"?(x.image||x.image_url||x.icon||x.icon_url||x.thumb||x.thumbnail||""):"";
const arrField=(x,keys)=>{let v;for(const k of keys){if(x?.[k]!==undefined){v=x[k];break}}if(typeof v==="string")v=v.split(/[,/|]/).map(s=>s.trim());return Array.isArray(v)?v:[]};
const classes=x=>arrField(x,["classes","class","roles","role","types"]);
const lanes=x=>arrField(x,["lanes","lane","positions"]);
const pick=a=>a[Math.floor(Math.random()*a.length)];
function toast(msg){const t=$("#toast");if(!t)return;t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function safe(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function playerNames(){return $$("#players input").map((e,i)=>e.value.trim()||["Quang","Đạt","Kiệt"][i])}
async function loadData(show=false){
  const loaded={...SAMPLE};let ok=0,errors=[];
  await Promise.all(Object.entries(FILES).map(async([key,file])=>{
    const url=new URL("./data/"+file,document.baseURI).href;
    try{
      const response=await fetch(url+"?v="+Date.now(),{cache:"no-store"});
      if(!response.ok)throw new Error("HTTP "+response.status);
      const parsed=await response.json(),items=list(parsed);
      if(!items.length)throw new Error("JSON không phải danh sách hoặc danh sách rỗng");
      loaded[key]=items;ok++;
    }catch(err){errors.push(file+": "+err.message);console.warn("AOV data load:",url,err)}
  }));
  // Add official Garena portrait URLs to the local hero records.
  // The public dataset mirrors the portrait URLs from Garena's hero pages.
  try {
    const portraitResponse = await fetch("https://cdn.jsdelivr.net/gh/MLuc24/lien-quan-data@main/data/heroes.json", {cache:"no-cache"});
    if (!portraitResponse.ok) throw new Error("HTTP " + portraitResponse.status);
    const portraitData = await portraitResponse.json();
    const normalizeHeroName = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase().replace(/[^a-z0-9]/g, "");
    const portraits = new Map(portraitData.map(hero => [normalizeHeroName(hero.name), hero.portrait || hero.skins?.[0]?.thumb || ""]));
    let matched = 0;
    loaded.heroes.forEach(hero => {
      const portrait = portraits.get(normalizeHeroName(nm(hero)));
      if (portrait) { hero.image = portrait; matched++; }
    });
    console.info(`AOV portraits: ${matched}/${loaded.heroes.length} matched`);
  } catch (err) {
    console.warn("Không tải được dữ liệu ảnh chân dung tướng; dùng ảnh có sẵn trong heroes.json.", err);
  }
  S.data=loaded;
  WHEELS.find(w=>w.id==="hero").items=loaded.heroes.map(nm);
  WHEELS.find(w=>w.id==="item").items=loaded.items.map(nm);
  WHEELS.find(w=>w.id==="spell").items=loaded.spells.map(nm);
  WHEELS.find(w=>w.id==="season").items=loaded.seasons.map(nm);
  for(const w of WHEELS)if(!w.items.length)w.items=["Chưa có dữ liệu"];
  $("#heroCount").textContent=loaded.heroes.length;
  $("#itemCount").textContent=loaded.items.length;
  $("#spellCount").textContent=loaded.spells.length;
  $("#dataStatus").textContent=ok===5?"Đã tải đủ 5 bộ dữ liệu":`Đã tải ${ok}/5 bộ dữ liệu`;
  $("#statusDot").style.background=ok?"#5bd6a0":"#e9b75a";
  $("#dataPill").textContent=ok===5?"SYNCED":"PARTIAL";
  renderTabs();drawWheel();renderLibrary();
  if(show)toast(ok===5?"Đã tải lại đủ dữ liệu.":errors.join(" | "));
}
function activeItems(){
  const w=WHEELS[S.current];
  if(w.id==="lane" && S.batchMode){
    const remaining=w.items.filter(x=>!S.usedLanes.has(x));
    return remaining.length?remaining:w.items;
  }
  if(w.id==="class" && (S.batchMode || $("#smartMode")?.checked) && S.out.lane){
    const available=new Set(S.data.heroes.filter(h=>lanes(h).includes(S.out.lane)).flatMap(classes));
    return w.items.filter(c=>available.has(c));
  }
  if(w.id!=="hero")return w.items;
  let pool=S.data.heroes.slice();
  const cls=S.out.class,lane=S.out.lane;
  if(S.batchMode || $("#smartMode")?.checked){
    if(cls)pool=pool.filter(h=>classes(h).includes(cls));
    if(lane)pool=pool.filter(h=>lanes(h).includes(lane));
  }
  return pool.map(nm);
}
function renderTabs(){
  $("#wheelTabs").innerHTML=WHEELS.map((w,i)=>`<button class="wheel-tab ${i===S.current?"active":""}" data-i="${i}"><small>${String(i+1).padStart(2,"0")}</small><b>${w.title.replace("RANDOM ","")}</b></button>`).join("");
  $$(".wheel-tab").forEach(b=>b.onclick=()=>{if(S.busy)return;S.current=+b.dataset.i;drawWheel();renderTabs()});
}
function drawWheel(){
  const canvas=$("#wheel");if(!canvas)return;
  const ctx=canvas.getContext("2d"),items=activeItems(),n=Math.max(items.length,1),cx=300,cy=300,r=278;
  ctx.clearRect(0,0,600,600);
  const colors=["#a86f2c","#27384b","#8c3941","#384c48","#5b477b","#a17a39","#30465a","#743d58"];
  for(let i=0;i<n;i++){
    const a0=S.rotation+i*2*Math.PI/n,a1=S.rotation+(i+1)*2*Math.PI/n;
    ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,a0,a1);ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();ctx.strokeStyle="#f2d18a";ctx.lineWidth=2;ctx.stroke();
    ctx.save();ctx.translate(cx,cy);ctx.rotate((a0+a1)/2);ctx.textAlign="right";ctx.fillStyle="#fff";ctx.font=`700 ${Math.max(10,Math.min(17,180/n))}px Inter`;let label=String(items[i]||"");if(label.length>22)label=label.slice(0,20)+"…";ctx.fillText(label,r-22,5);ctx.restore();
  }
  ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="#e9b75a";ctx.lineWidth=7;ctx.stroke();
  $("#wheelTitle").textContent=String(S.current+1).padStart(2,"0")+" · "+WHEELS[S.current].title;
  $("#wheelStep").textContent=(S.current+1)+" / "+WHEELS.length;
  $("#wheelResult").textContent=S.out[WHEELS[S.current].id]||"SẴN SÀNG QUAY";
  $("#wheelHint").textContent=WHEELS[S.current].id==="hero"?`${items.length} tướng sau khi lọc theo class/lane`:`${items.length} lựa chọn`;
}
function spin(index){
  if(S.busy)return Promise.resolve(null);
  S.current=index;renderTabs();drawWheel();
  const items=activeItems();
  if(!items.length||items[0]==="Chưa có dữ liệu"){toast("Vòng quay này chưa có dữ liệu.");return Promise.resolve(null)}
  S.busy=true;$("#spinCurrent").disabled=true;
  const chosenIndex=Math.floor(Math.random()*items.length),n=items.length;
  const target=-Math.PI/2-(chosenIndex+.5)*2*Math.PI/n,start=S.rotation;
  const delta=((target-start)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)+Math.PI*2*(5+Math.floor(Math.random()*3));
  const began=performance.now(),duration=2100;
  return new Promise(resolve=>{
    function frame(now){
      const p=Math.min(1,(now-began)/duration),ease=1-Math.pow(1-p,4);
      S.rotation=start+delta*ease;drawWheel();
      if(p<1)requestAnimationFrame(frame);
      else{
        S.rotation=target;const chosen=items[chosenIndex],id=WHEELS[index].id;
        S.out[id]=chosen;if(id==="lane" && S.batchMode)S.usedLanes.add(chosen);S.busy=false;$("#spinCurrent").disabled=false;drawWheel();resolve(chosen);
      }
    }requestAnimationFrame(frame);
  });
}
function findHero(name){return S.data.heroes.find(h=>nm(h)===name)}
function chooseFilteredHero(lane,cls,used){
  let pool=S.data.heroes.filter(h=>classes(h).includes(cls)&&lanes(h).includes(lane));
  if($("#noRepeat").checked)pool=pool.filter(h=>!used.has(nm(h)));
  return pool.length?pick(pool):null;
}
async function randomizeAll(){
  if(S.busy)return;
  S.results=[];S.out={};S.usedLanes=new Set();S.batchMode=true;const names=playerNames(),used=new Set(),per=$("#perPlayer").checked;
  $("#matchResults").innerHTML='<div class="empty">Đang quay lần lượt các vòng…</div>';
  for(let i=0;i<(per?names.length:1);i++){
    const player=names[i%names.length];
    const lane=await spin(0);if(!lane)break;
    const cls=await spin(1);if(!cls)break;
    const heroName=await spin(2);
    if(!heroName||heroName.startsWith("Không có")){toast(`Không có tướng thuộc ${cls} phù hợp ${lane}. Kiểm tra heroes.json.`);break}
    const hero=findHero(heroName);if($("#noRepeat").checked)used.add(heroName);
    const build=await spin(3);
    const item=await spin(4);
    const spell=await spin(5);
    let challenge;
    if($("#wild").checked)challenge=await spin(6);else{challenge="Không có thử thách";S.out.challenge=challenge}
    const seasonal=await spin(7);
    const picker= $("#pickerMode").value==="assigned"?names[(i+names.length-1)%names.length]+" chọn cho "+player:"Website random";
    S.results.push({player,lane,cls,hero,build,item,spell,challenge,seasonal,picker});
  }
  S.batchMode=false;
  renderResults();
  if(S.results.length){const hist={date:new Date().toISOString(),results:S.results.map(r=>({...r,hero:nm(r.hero)}))};S.history.unshift(hist);S.history=S.history.slice(0,20);localStorage.setItem("aov-randomizer-history",JSON.stringify(S.history));renderHistory();toast("Đã tạo kết quả cho nhóm!")}
}
function renderResults(){
  if(!S.results.length){$("#matchResults").innerHTML='<div class="empty">Chưa tạo được kết quả. Hãy kiểm tra class và lane trong heroes.json.</div>';return}
  $("#matchDate").textContent=new Date().toLocaleString("vi-VN");
  $("#matchResults").innerHTML=S.results.map(r=>{const im=img(r.hero);return `<article class="result-card"><div class="result-card-top"><h3>${safe(r.player)}</h3><span class="result-badge">${safe(r.lane)}</span></div><div class="hero-result">${im?`<img src="${safe(im)}" alt="">`:`<div class="avatar">⚔</div>`}<div><b>${safe(nm(r.hero))}</b><small>${safe(r.cls)}</small></div></div><div class="result-line"><b>Người chọn:</b> ${safe(r.picker)}</div><div class="result-line"><b>Kiểu build:</b> ${safe(r.build)}</div><div class="result-line"><b>Trang bị ngẫu nhiên:</b> ${safe(r.item)}</div><div class="result-line"><b>Phép bổ trợ:</b> ${safe(r.spell)}</div><div class="result-line"><b>Thử thách:</b> ${safe(r.challenge)}</div><div class="result-line"><b>Thử thách mùa:</b> ${safe(r.seasonal||"—")}</div></article>`}).join("");
}
function renderHistory(){
  const el=$("#historyList");if(!el)return;
  el.innerHTML=S.history.length?S.history.map((h,i)=>`<div class="history-entry"><b>Trận ${S.history.length-i} · ${h.results.map(r=>r.player+": "+r.hero).join(" / ")}</b><small>${new Date(h.date).toLocaleString("vi-VN")}</small></div>`).join(""):'<span class="muted">Chưa có trận nào.</span>';
}
function renderLibrary(){
  const type=$("#libraryType").value,term=$("#search").value.toLowerCase(),items=S.data[type]||[];
  const filtered=items.filter(x=>nm(x).toLowerCase().includes(term));
  $("#libraryCount").textContent=`Hiển thị ${filtered.length} / ${items.length} mục`;
  $("#libraryGrid").innerHTML=filtered.slice(0,120).map(x=>{const image=img(x),sub=classes(x).join(" · ")||x.category||x.type||"";return `<article class="library-card"><a href="${safe(x.official_url||"https://lienquan.garena.vn/hoc-vien/")}" target="_blank" rel="noreferrer">${image?`<img loading="lazy" src="${safe(image)}" alt="${safe(nm(x))}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'placeholder-art',textContent:'AOV'}))">`:`<div class="placeholder-art">AOV</div>`}</a><div><b>${safe(nm(x))}</b><small>${safe(sub)}</small></div></article>`}).join("")||'<div class="empty">Không tìm thấy dữ liệu.</div>';
}
function reset(){S.out={};S.results=[];drawWheel();$("#matchResults").innerHTML='<div class="empty">Đã xóa kết quả hiện tại.</div>';toast("Đã xóa kết quả.")}
function init(){
  const saved=JSON.parse(localStorage.getItem("aov-randomizer-players")||"null");
  if(saved&&saved.length===3)$$("#players input").forEach((e,i)=>e.value=saved[i]);
  $$("#players input").forEach(e=>e.addEventListener("input",()=>localStorage.setItem("aov-randomizer-players",JSON.stringify(playerNames()))));
  $("#spinCurrent").onclick=()=>spin(S.current);$("#spinAll").onclick=randomizeAll;$("#quickAll").onclick=randomizeAll;
  $("#prevWheel").onclick=()=>{if(S.busy)return;S.current=(S.current+WHEELS.length-1)%WHEELS.length;renderTabs();drawWheel()};
  $("#nextWheel").onclick=()=>{if(S.busy)return;S.current=(S.current+1)%WHEELS.length;renderTabs();drawWheel()};
  $("#clearResult").onclick=reset;$("#refreshData").onclick=()=>loadData(true);
  $("#clearHistory").onclick=()=>{S.history=[];localStorage.removeItem("aov-randomizer-history");renderHistory()};
  $("#libraryType").onchange=renderLibrary;$("#search").oninput=renderLibrary;
  $("#jumpLibrary").onclick=()=>$("#library").scrollIntoView({behavior:"smooth"});
  S.history=JSON.parse(localStorage.getItem("aov-randomizer-history")||"[]");renderHistory();renderTabs();loadData();
}
init();
