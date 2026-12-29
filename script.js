(() => {
const colors = ["blue","red","green","yellow"];
const names = {blue:"BLUE",red:"RED",green:"GREEN",yellow:"YELLOW"};
const start = {blue:0,red:13,green:26,yellow:39};
const path = [
[6,1],[7,1],[8,1],[9,2],[9,3],[9,4],[9,5],[9,6],[10,7],[11,7],[12,7],[13,7],[14,7],
[13,8],[12,8],[11,8],[10,8],[9,9],[9,10],[9,11],[9,12],[9,13],[9,14],[8,13],[7,13],
[6,13],[5,13],[4,13],[3,13],[2,13],[1,13],[1,12],[1,11],[1,10],[1,9],[1,8],
[0,7],[1,6],[1,5],[1,4],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[5,1],[6,0],[7,0],[8,0],[8,1],[6,1]
];
// Use a clean 52-space ring; each colour starts 13 spaces apart.
const ring = [
[6,1],[7,1],[8,1],[9,1],[10,1],[11,1],[12,1],[13,1],[13,2],[13,3],[13,4],[13,5],[13,6],
[13,7],[13,8],[13,9],[13,10],[13,11],[13,12],[13,13],[12,13],[11,13],[10,13],[9,13],[8,13],
[7,13],[6,13],[5,13],[4,13],[3,13],[2,13],[1,13],[1,12],[1,11],[1,10],[1,9],[1,8],
[1,7],[1,6],[1,5],[1,4],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[6,2],[6,3],[6,4]
];
const lanes = {
 blue:[[7,8],[7,9],[7,10],[7,11],[7,12]],
 red:[[2,7],[3,7],[4,7],[5,7],[6,7]],
 green:[[7,2],[7,3],[7,4],[7,5],[7,6]],
 yellow:[[12,7],[11,7],[10,7],[9,7],[8,7]]
};
const safe = new Set([1,9,14,22,27,35,40,48]);
const board = document.getElementById("board"), track = document.getElementById("track");
const message = document.getElementById("message"), turnNote = document.getElementById("turnNote");
let current = "blue", rolled = null, soundOn = true, gameOver = false;
let tokens = {};
colors.forEach(c => tokens[c] = Array.from({length:4},(_,i)=>({id:i,step:-1})));

function makeBoard(){
  ring.forEach(([x,y],i)=>{
    const cell=document.createElement("div");cell.className="cell";
    cell.style.left=(x/15*100)+"%";cell.style.top=(y/15*100)+"%";
    if(safe.has(i))cell.classList.add("safe");
    track.appendChild(cell);
  });
  Object.entries(lanes).forEach(([c,coords])=>coords.forEach(([x,y])=>{
    const cell=document.createElement("div");cell.className="cell lane-"+c;
    cell.style.left=(x/15*100)+"%";cell.style.top=(y/15*100)+"%";track.appendChild(cell);
  }));
  colors.forEach(c=>{
    const yard=document.getElementById("yard-"+c);
    for(let i=0;i<4;i++){const t=document.createElement("button");t.className="token yard-token "+c;t.textContent=i+1;t.dataset.color=c;t.dataset.id=i;t.setAttribute("aria-label",names[c]+" token "+(i+1));t.addEventListener("click",()=>chooseToken(c,i));yard.appendChild(t);}
  });
}
function globalIndex(c,step){return (start[c]+step)%52}
function coords(c,t){
 if(t.step<0)return null;
 if(t.step<52)return ring[globalIndex(c,t.step)];
 if(t.step<57)return lanes[c][t.step-52];
 return null;
}
function render(){
 document.querySelectorAll(".token.moving").forEach(e=>e.remove());
 colors.forEach(c=>{
   const yard=document.getElementById("yard-"+c);
   [...yard.children].forEach(el=>{el.style.visibility=tokens[c][+el.dataset.id].step===-1?"visible":"hidden";});
   tokens[c].forEach(t=>{
    if(t.step<0||t.step>=57)return;
    const [x,y]=coords(c,t);const el=document.createElement("button");
    el.className="token moving "+c+(legal(c,t.id)?" selectable":"");el.textContent=t.id+1;
    el.style.left=(x/15*100)+"%";el.style.top=(y/15*100)+"%";
    el.setAttribute("aria-label",names[c]+" token "+(t.id+1));el.addEventListener("click",()=>chooseToken(c,t.id));track.appendChild(el);
   });
 });
 colors.forEach(c=>{
   const panel=document.querySelector(`[data-player="${c}"]`),btn=panel.querySelector(".dice-button");
   panel.classList.toggle("active",c===current);
   btn.disabled=c!==current||rolled!==null||gameOver;
   btn.querySelector(".die-face").textContent= c===current && rolled!==null ? ["","⚀","⚁","⚂","⚃","⚄","⚅"][rolled] : (c===current?"⚀":"–");
 });
 turnNote.textContent=gameOver?"GAME FINISHED":names[current]+" PLAYER — YOUR TURN";
}
function legal(c,id){
 if(c!==current||rolled===null||gameOver)return false;
 const t=tokens[c][id];return t.step===-1?rolled===6:(t.step+rolled<=57);
}
function roll(c){
 if(c!==current||rolled!==null||gameOver)return;
 rolled=Math.floor(Math.random()*6)+1;
 message.textContent=names[c]+" rolled "+rolled+". Choose a highlighted token.";
 if(soundOn){try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=420+rolled*45;g.gain.value=.05;o.start();o.stop(a.currentTime+.12);}catch(e){}}
 const moves=tokens[c].filter(t=>legal(c,t.id));
 if(!moves.length){message.textContent+=" No move available.";setTimeout(()=>nextTurn(false),900);}
 render();
}
function chooseToken(c,id){
 if(!legal(c,id))return;
 const t=tokens[c][id];
 if(t.step===-1)t.step=0;else t.step+=rolled;
 const landed=coords(c,t);
 let captured=false;
 if(t.step<52 && !safe.has(globalIndex(c,t.step))){
  colors.filter(other=>other!==c).forEach(other=>tokens[other].forEach(ot=>{
    if(ot.step>=0&&ot.step<52){const op=coords(other,ot);if(op[0]===landed[0]&&op[1]===landed[1]){ot.step=-1;captured=true;}}
  }));
 }
 const six=rolled===6;rolled=null;
 if(tokens[c].every(x=>x.step===57)){gameOver=true;message.textContent=names[c]+" wins! All four tokens reached home.";}
 else if(captured){message.textContent="Captured! "+names[c]+" gets another turn."; }
 else if(six){message.textContent="Six! "+names[c]+" gets another turn.";}
 else {message.textContent=names[c]+" moved. Next player's turn.";}
 if(!gameOver&&!six&&!captured)advance();
 render();
}
function advance(){current=colors[(colors.indexOf(current)+1)%4];rolled=null;}
function nextTurn(){advance();render();}
document.querySelectorAll("[data-roll]").forEach(btn=>btn.addEventListener("click",()=>roll(btn.dataset.roll)));
document.getElementById("newGame").addEventListener("click",()=>{
 if(!confirm("Start a new four-player game?"))return;
 colors.forEach(c=>tokens[c].forEach(t=>t.step=-1));current="blue";rolled=null;gameOver=false;message.textContent="New game started. Blue rolls first.";render();
});
document.getElementById("rulesBtn").addEventListener("click",()=>document.getElementById("rulesDialog").showModal());
document.getElementById("closeRules").addEventListener("click",()=>document.getElementById("rulesDialog").close());
document.getElementById("soundBtn").addEventListener("click",e=>{soundOn=!soundOn;e.currentTarget.textContent=soundOn?"🔊":"🔇";});
makeBoard();render();
})();