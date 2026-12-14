// The selected rules are copied at grid creation. Settings cannot rebalance a live race.
const difficulties=[
 ['Easy',"You're a shy little mouse",1,1.15,'Full supplies · 15% extra hull'],
 ['Normal','You like a blast out',.70,1,'70% supplies · Standard hull'],
 ['Hard',"You're a glutton for punishment",.60,1,'60% supplies · 1 in 7 power-ups repairs your car'],
 ['Insane','You love to lose and die',.55,.85,'55% supplies · 15% less hull · No repair pickups']
];
if(!Number.isInteger(save.difficulty)||!difficulties[save.difficulty])save.difficulty=1;
let raceLevel=save.difficulty;
function playerHull(d,level){
 return Math.round((d[6]*4+save.mods[1]*68)*difficulties[level][3])
}
function shuffle(list,random){
 for(let i=list.length-1;i>0;i--){
  let k=Math.floor(random()*(i+1));[list[i],list[k]]=[list[k],list[i]]
 }
 return list
}
function thinSupplies(random){
 if(!raceLevel)return;
 const density=difficulties[raceLevel][2],total=Math.round(items.length*density);
 const active=items.filter(t=>t.type),count=Math.round(active.length*density);
 const repair=active.filter(t=>t.type===1);
 // Small fields consume fewer grid RNG draws. Keep Normal's repair count
 // above Hard even on tracks where the initial repair roll is unusually low.
 const hardQuota=Math.round(Math.round(active.length*.6)/7);
 const n=raceLevel===3?0:raceLevel===2?hardQuota:Math.max(hardQuota+1,Math.round(repair.length*density));
 // Sample without replacement, retaining at least one of each real equipment
 // type, not just the service cache with the same type as the starter gun.
 const keep=new Set(shuffle(repair,random).slice(0,n));
 const rest=shuffle(active.filter(t=>t.type!==1),random);
 for(let i=2;i<5+armory.length;i++){
  const t=rest.find(t=>!t.service&&t.type===i);
  if(t)keep.add(t)
 }
 for(const t of rest)if(keep.size<count)keep.add(t);
 for(const t of shuffle(items.filter(t=>!t.type),random).slice(0,total-count))keep.add(t);
 items=items.filter(t=>keep.has(t))
}
function chooseDifficulty(){
 mode='difficulty';
 modal('Difficulty',`<p>Choose the rules for the next start. Rivals keep their factory hulls.</p>
 <div class="grid difficulty">${difficulties.map(([name,line,d,h,note],i)=>`<button class="${save.difficulty===i?'on':''}" aria-pressed="${save.difficulty===i}" onclick="save.difficulty=${i};persist();menu()"><strong>${name}</strong><span>${line}</span><small>${note}</small></button>`).join('')}</div>
 <p>Supplies include scrap, power-ups and equipment. Repair odds exclude scrap. Free Roam keeps its unlimited hull.</p>`,'<button onclick="menu()">Back</button>')
}
function difficultyPicker(){
 return '<label>Next start <select aria-label="Difficulty" onchange="save.difficulty=+this.value;persist()">'+difficulties.map(([name,line],i)=>'<option value="'+i+'" '+(i===save.difficulty?'selected':'')+'>'+name+' · '+line+'</option>').join('')+'</select></label>'
}
