const { setup } = require("./game.test.cjs");
for (const mobile of [false, true]) {
  let wins = 0,
    total = 100;
  for (let seed = 1; seed <= total; seed++) {
    const g = setup(seed, mobile);
    g.read(`start(); for(let n=0;n<3601&&state==='playing';n++){
 const task=items.find(i=>i.task);let target=task?task.x:player;
 const threats=items.filter(i=>!i.task&&i.y>285&&i.y<410);
 if(shield<=0&&threats.some(i=>Math.abs(i.x-player)<100)){if(cool<=0)boundary();else {const safe=[45,W-45,player-140,player+140].map(v=>Math.max(45,Math.min(W-45,v))).filter(v=>threats.every(i=>Math.abs(i.x-v)>100));if(safe.length)target=safe.sort((a,b)=>Math.abs(a-target)-Math.abs(b-target))[0];}}
 player+=Math.max(-430/60,Math.min(430/60,target-player));tick(1/60);
 }`);
    if (g.read("score") >= 8) wins++;
  }
  console.log(
    (mobile ? "Mobile" : "Desktop") +
      " strategy simulation: " +
      wins +
      "/" +
      total +
      " wins",
  );
  if (wins < 75) process.exitCode = 1;
}
