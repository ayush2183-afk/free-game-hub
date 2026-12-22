const games = [
  { name:"Neon Snake", category:"CLASSIC", icon:"🐍", mode:"snake", tip:"Use arrow keys or WASD to eat the neon dots.", colors:["#163b52","#1a5a63"] },
  { name:"Pixel Pong", category:"SPORT", icon:"🏓", mode:"pong", tip:"Move your paddle with the mouse or arrow keys.", colors:["#46224d","#8c3e75"] },
  { name:"Neon Breaker", category:"ARCADE", icon:"🧱", mode:"breaker", tip:"Move your paddle with the mouse or arrows.", colors:["#26365b","#7c5bc7"] },
  { name:"Sky Hopper", category:"ACTION", icon:"🐥", mode:"flappy", tip:"Press Space or click/tap to hop through the gates.", colors:["#174d66","#dca84d"] },
  { name:"Color Rush", category:"PUZZLE", icon:"🎨", mode:"color", tip:"Choose the name that matches the word, not its color.", colors:["#4a1d50","#c74e7b"] },
  { name:"Memory Grid", category:"PUZZLE", icon:"🧠", mode:"memory", tip:"Find matching pairs. Match all tiles to win.", colors:["#17455d","#48a3a7"] },
  { name:"Orbit Escape", category:"SHOOTER", icon:"🚀", mode:"orbit", tip:"Move with WASD or arrows. Dodge incoming asteroids.", colors:["#172d59","#6a45a6"] },
  { name:"Mole Buster", category:"ACTION", icon:"🔨", mode:"mole", tip:"Click or tap the mole when it appears.", colors:["#4d3421","#c17c4a"] },
  { name:"Maze Runner", category:"PUZZLE", icon:"🗺️", mode:"maze", tip:"Use arrows or WASD to reach the green exit.", colors:["#1d4b46","#6db56a"] },
  { name:"Target Dash", category:"REFLEX", icon:"🎯", mode:"target", tip:"Click the targets before they disappear.", colors:["#542b3e","#d45d71"] },
  { name:"Number 2048", category:"PUZZLE", icon:"4️⃣", mode:"2048", tip:"Use arrow keys or WASD to combine matching tiles.", colors:["#6a4a25","#cba466"] },
  { name:"Tic Tac Duel", category:"STRATEGY", icon:"⭕", mode:"tictactoe", tip:"Get three in a row to beat the AI.", colors:["#263a55","#5e91c8"] },
  { name:"Mine Sweep", category:"PUZZLE", icon:"💣", mode:"mine", tip:"Reveal safe tiles. Right-click or long press to flag.", colors:["#31404b","#7c929e"] },
  { name:"Block Drop", category:"ARCADE", icon:"🧊", mode:"block", tip:"Use arrows to move and rotate falling blocks.", colors:["#372866","#7d55c8"] },
  { name:"Coin Catch", category:"ARCADE", icon:"🪙", mode:"coin", tip:"Move left and right to catch coins and avoid bombs.", colors:["#62511f","#d2a52c"] },
  { name:"Quick Reaction", category:"REFLEX", icon:"⚡", mode:"reaction", tip:"Wait for green, then press the spacebar or tap.", colors:["#314f23","#89bd50"] },
  { name:"Word Sprint", category:"WORD", icon:"⌨️", mode:"word", tip:"Type the shown word and press Enter.", colors:["#343b62","#6d78ac"] },
  { name:"Trivia Nova", category:"QUIZ", icon:"💡", mode:"quiz", tip:"Choose the correct answer before time runs out.", colors:["#53334d","#b76e91"] },
  { name:"Rock Paper Ace", category:"CLASSIC", icon:"✂️", mode:"rps", tip:"Choose rock, paper, or scissors.", colors:["#4d2e37","#b96872"] },
  { name:"Meteor Dodger", category:"ACTION", icon:"☄️", mode:"dodger", tip:"Move with arrows or WASD to avoid meteors.", colors:["#4a2023","#c45c42"] }
];

const grid = document.getElementById("gameGrid");
const modal = document.getElementById("gameModal");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("gameOverlay");
let currentGame = null;
let animationId = null;
let score = 0;
let gameState = null;
let keys = {};
let pointer = {x:360,y:240};

function makeStars() {
  const stars = document.getElementById("stars");
  for (let i=0;i<30;i++) {
    const s=document.createElement("i");
    s.style.left=`${Math.random()*100}%`;
    s.style.top=`${Math.random()*100}%`;
    s.style.opacity=Math.random()*.8+.2;
    stars.appendChild(s);
  }
}
makeStars();

games.forEach((game,index)=>{
  const card=document.createElement("article");
  card.className="game-card";
  card.dataset.name=game.name.toLowerCase();
  card.innerHTML=`
    <div class="card-art" style="--card-a:${game.colors[0]};--card-b:${game.colors[1]}">
      <div class="game-icon">${game.icon}</div>
    </div>
    <div class="card-info">
      <div><h3>${game.name}</h3><p>${game.category}</p></div>
      <span class="play-dot">▶</span>
    </div>`;
  card.addEventListener("click",()=>openGame(index));
  grid.appendChild(card);
});

document.getElementById("gameSearch").addEventListener("input",(e)=>{
  const query=e.target.value.toLowerCase();
  document.querySelectorAll(".game-card").forEach(card=>{
    card.classList.toggle("hidden",!card.dataset.name.includes(query));
  });
});

document.getElementById("themeButton").addEventListener("click",()=>{
  document.body.classList.toggle("light");
});

document.getElementById("randomButton").addEventListener("click",()=>{
  openGame(Math.floor(Math.random()*games.length));
});

function openGame(index){
  currentGame=games[index];
  document.getElementById("modalTitle").textContent=currentGame.name;
  document.getElementById("modalCategory").textContent=currentGame.category;
  document.getElementById("gameTip").textContent=currentGame.tip;
  document.getElementById("overlayTitle").textContent="READY?";
  document.getElementById("overlayText").textContent=currentGame.tip;
  overlay.classList.remove("hidden");
  score=0;
  updateScore();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
  clearCanvas();
}

document.getElementById("closeModal").addEventListener("click",closeGame);
modal.addEventListener("click",(e)=>{ if(e.target===modal) closeGame(); });
document.addEventListener("keydown",(e)=>{
  keys[e.key.toLowerCase()]=true;
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault();
});
document.addEventListener("keyup",(e)=>{ keys[e.key.toLowerCase()]=false; });

function closeGame(){
  cancelAnimationFrame(animationId);
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  gameState=null;
}

function clearCanvas(){
  ctx.fillStyle="#07111f";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="rgba(66,219,232,.08)";
  for(let x=0;x<720;x+=36)ctx.fillRect(x,0,1,480);
  for(let y=0;y<480;y+=36)ctx.fillRect(0,y,720,1);
}

function updateScore(add=0){
  if(add) score+=add;
  document.getElementById("modalScore").textContent=score;
  const saved=Number(localStorage.getItem("playnovaScore")||0);
  if(score>saved){ localStorage.setItem("playnovaScore",score); }
  document.getElementById("totalScore").textContent=localStorage.getItem("playnovaScore")||0;
}
document.getElementById("totalScore").textContent=localStorage.getItem("playnovaScore")||0;

document.getElementById("startGame").addEventListener("click",()=>{
  overlay.classList.add("hidden");
  cancelAnimationFrame(animationId);
  startMode(currentGame.mode);
});

canvas.addEventListener("pointermove",(e)=>{
  const r=canvas.getBoundingRect?.();
  const rect=canvas.getBoundingClientRect();
  pointer.x=(e.clientX-rect.left)*(canvas.width/rect.width);
  pointer.y=(e.clientY-rect.top)*(canvas.height/rect.height);
});
canvas.addEventListener("pointerdown",(e)=>{
  const rect=canvas.getBoundingRect?.() || canvas.getBoundingClientRect();
  pointer.x=(e.clientX-rect.left)*(canvas.width/rect.width);
  pointer.y=(e.clientY-rect.top)*(canvas.height/rect.height);
  if(gameState?.onClick) gameState.onClick(pointer.x,pointer.y);
});

function startMode(mode){
  score=0;updateScore();
  clearCanvas();
  const map={
    snake:snakeGame,pong:pongGame,breaker:breakerGame,flappy:flappyGame,color:colorGame,
    memory:memoryGame,orbit:dodgerGame,mole:moleGame,maze:mazeGame,target:targetGame,
    2048:twenty48Game,tictactoe:tictactoeGame,mine:mineGame,block:blockGame,
    coin:catchGame,reaction:reactionGame,word:wordGame,quiz:quizGame,rps:rpsGame,dodger:dodgerGame
  };
  (map[mode]||targetGame)();
}

function loop(fn){ cancelAnimationFrame(animationId); function tick(){fn();animationId=requestAnimationFrame(tick);} tick(); }
function text(t,x,y,size=30,color="#fff",align="center"){ctx.font=`800 ${size}px Manrope`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(t,x,y);}

function snakeGame(){
  const s=24, grid=20;
  let snake=[{x:10,y:10}], dir={x:1,y:0}, next={x:1,y:0};
  let food={x:15,y:10};
  const place=()=>{food={x:Math.floor(Math.random()*grid),y:Math.floor(Math.random()*grid)}};
  gameState={onClick:()=>{}};
  function tick(){
    if(keys.arrowup&&dir.y!==1)next={x:0,y:-1}; if(keys.arrowdown&&dir.y!==-1)next={x:0,y:1};
    if(keys.arrowleft&&dir.x!==1)next={x:-1,y:0}; if(keys.arrowright&&dir.x!==-1)next={x:1,y:0};
    if(keys.w&&dir.y!==1)next={x:0,y:-1}; if(keys.s&&dir.y!==-1)next={x:0,y:1};
    if(keys.a&&dir.x!==1)next={x:-1,y:0}; if(keys.d&&dir.x!==-1)next={x:1,y:0};
    dir=next;const head={x:(snake[0].x+dir.x+grid)%grid,y:(snake[0].y+dir.y+grid)%grid};
    if(snake.some(p=>p.x===head.x&&p.y===head.y)){showEnd("GAME OVER");return;}
    snake.unshift(head);
    if(head.x===food.x&&head.y===food.y){updateScore(10);place();}else snake.pop();
    clearCanvas();
    ctx.fillStyle="#ff5d9e";ctx.shadowBlur=12;ctx.shadowColor="#ff5d9e";ctx.fillRect(food.x*s+5,food.y*s+5,s-10,s-10);ctx.shadowBlur=0;
    snake.forEach((p,i)=>{ctx.fillStyle=i?"#b9ff3d":"#42dbe8";ctx.fillRect(p.x*s+2,p.y*s+2,s-4,s-4)});
  }
  setIntervalForGame(tick,120);
}
function setIntervalForGame(fn,ms){ clearInterval(gameState?.timer); const timer=setInterval(fn,ms); gameState.timer=timer; }

function pongGame(){
  let ball={x:360,y:240,vx:4,vy:3,r:9}, player={y:210}, ai={y:210};
  gameState={onClick(){}};
  loop(()=>{
    clearCanvas();player.y=pointer.y-45;
    ai.y+=((ball.y-55)-ai.y)*.05;
    ball.x+=ball.vx;ball.y+=ball.vy;
    if(ball.y<9||ball.y>471)ball.vy*=-1;
    if(ball.x<34&&ball.y>player.y&&ball.y<player.y+90){ball.vx=Math.abs(ball.vx);updateScore(1)}
    if(ball.x>686&&ball.y>ai.y&&ball.y<ai.y+90){ball.vx=-Math.abs(ball.vx);updateScore(1)}
    if(ball.x<0||ball.x>720){showEnd(ball.x<0?"AI SCORES":"POINT!");return}
    ctx.fillStyle="#42dbe8";ctx.fillRect(12,player.y,18,90);
    ctx.fillStyle="#ff5d9e";ctx.fillRect(690,ai.y,18,90);
    ctx.fillStyle="#b9ff3d";ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,7);ctx.fill();
  });
}

function breakerGame(){
  let paddle={x:310,w:100}, ball={x:360,y:360,vx:4,vy:-4,r:8};
  let bricks=[];for(let r=0;r<5;r++)for(let c=0;c<10;c++)bricks.push({x:c*68+20,y:r*28+30,w:58,h:18,on:true});
  loop(()=>{
    clearCanvas();paddle.x=pointer.x-paddle.w/2;
    ball.x+=ball.vx;ball.y+=ball.vy;
    if(ball.x<8||ball.x>712)ball.vx*=-1;if(ball.y<8)ball.vy=Math.abs(ball.vy);
    if(ball.y>452&&ball.x>paddle.x&&ball.x<paddle.x+paddle.w){ball.vy=-Math.abs(ball.vy);updateScore(2)}
    if(ball.y>480){showEnd("GAME OVER");return}
    bricks.forEach((b,i)=>{if(b.on){ctx.fillStyle=["#ff5d9e","#ff9d3d","#b9ff3d","#42dbe8","#7d55c8"][i%5];ctx.fillRect(b.x,b.y,b.w,b.h);if(ball.x>b.x&&ball.x<b.x+b.w&&ball.y>b.y&&ball.y<b.y+b.h){b.on=false;ball.vy*=-1;updateScore(10)}}});
    ctx.fillStyle="#b9ff3d";ctx.fillRect(paddle.x,440,paddle.w,14);ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,7);ctx.fillStyle="#fff";ctx.fill();
  });
}

function flappyGame(){
  let bird={y:240,v:0}, pipes=[], frame=0;
  gameState={onClick(){bird.v=-7}};
  const hop=(e)=>{if(e.code==="Space")bird.v=-7};
  document.addEventListener("keydown",hop);
  loop(()=>{
    bird.v+=.45;bird.y+=bird.v;frame++;
    if(frame%85===0)pipes.push({x:720,g:160-Math.random()*100+50});
    if(keys[" "])bird.v=-7;
    clearCanvas();ctx.fillStyle="#42dbe8";
    pipes.forEach(p=>{
      p.x-=3;
      ctx.fillRect(p.x,0,54,p.g-70);
      ctx.fillRect(p.x,p.g+70,54,480-p.g-70);
      if(p.x<128&&p.x>92&&(bird.y<p.g-70||bird.y>p.g+70)){showEnd("GAME OVER");return;}
      if(p.x===-3)updateScore(10);
    });
    ctx.fillStyle="#b9ff3d";ctx.beginPath();ctx.arc(110,bird.y,18,0,7);ctx.fill();
    if(bird.y<0||bird.y>480){showEnd("GAME OVER");return}
  });
}

function showEnd(title){
  cancelAnimationFrame(animationId);
  clearInterval(gameState?.timer);
  updateScore();
  overlay.classList.remove("hidden");
  document.getElementById("overlayTitle").textContent=title;
  document.getElementById("overlayText").textContent=`Final score: ${score}`;
  document.getElementById("startGame").textContent="PLAY AGAIN";
}

function colorGame(){
  const words=["RED","BLUE","GREEN","YELLOW","PURPLE"];
  const colors=["#ff5d9e","#42dbe8","#b9ff3d","#ff9d3d","#aa78ff"];
  let round;
  function next(){
    const wordIndex=Math.floor(Math.random()*words.length);
    const colorIndex=Math.floor(Math.random()*words.length);
    round={wordIndex,colorIndex};
    clearCanvas();
    text("CHOOSE THE WORD",360,70,18,"#98a7ba");
    text(words[wordIndex],360,190,72,colors[colorIndex]);
    words.forEach((w,i)=>{
      ctx.fillStyle=i===round.colorIndex?colors[i]:"#17283b";
      ctx.fillRect(72+i*116,310,96,70);
      text(w,120+i*116,351,16,i===round.colorIndex?"#07111f":"#f7f9fc");
    });
  }
  gameState={onClick(x,y){
    if(y<310||y>380)return;
    const i=Math.floor((x-72)/116);
    if(i===round.wordIndex){updateScore(10);next();}else showEnd("WRONG!");
  }};
  next();
}

function memoryGame(){
  const symbols=["◆","●","▲","★","■","♥","♠","✦"];
  let cards=[...symbols,...symbols].sort(()=>Math.random-.5), open=[], matched=[];
  function draw(){
    clearCanvas();
    cards.forEach((symbol,i)=>{
      const c=Math.floor(i%4),r=Math.floor(i/4);
      const x=190+c*88,y=50+r*88;
      ctx.fillStyle=matched.includes(i)||open.includes(i)? "#b9ff3d":"#17283b";
      ctx.fillRect(x,y,74,74);
      if(matched.includes(i)||open.includes(i)){text(symbol,x+37,y+50,34,"#07111f");}
    });
  }
  gameState={onClick(x,y){
    const c=Math.floor((x-190)/88),r=Math.floor((y-50)/88);
    const i=r*4+c;
    if(c<0||c>3||r<0||r>3||open.includes(i)||matched.includes(i)||open.length>=2)return;
    open.push(i);draw();
    if(open.length===2){
      const[a,b]=open;
      if(cards[a]===cards[b]){matched.push(a,b);open=[];updateScore(20);draw();if(matched.length===16)setTimeout(()=>showEnd("YOU WIN!"),350)}
      else setTimeout(()=>{open=[];draw()},550);
    }
  }};
  draw();
}

function moleGame(){
  let mole={x:360,y:240}, alive=Date.now();
  function place(){mole={x:90+Math.random()*540,y:80+Math.random()*320};alive=Date.now();}
  place();
  gameState={onClick(x,y){
    if(Math.hypot(x-mole.x,y-mole.y)<55){updateScore(10);place();}
  }};
  loop(()=>{
    clearCanvas();
    if(Date.now()-alive>900)place();
    ctx.fillStyle="#c17c4a";ctx.beginPath();ctx.arc(mole.x,mole.y,45,0,7);ctx.fill();
    ctx.fillStyle="#4d3421";ctx.beginPath();ctx.arc(mole.x-16,mole.y-5,10,0,7);ctx.arc(mole.x+16,mole.y-5,10,0,7);ctx.fill();
    ctx.fillStyle="#ffb3b3";ctx.beginPath();ctx.arc(mole.x,mole.y+16,18,0,7);ctx.fill();
  });
}

function targetGame(){
  let target={x:360,y:240,r:34};
  function place(){target={x:70+Math.random()*580,y:70+Math.random()*340,r:24+Math.random()*18};}
  place();
  gameState={onClick(x,y){
    if(Math.hypot(x-target.x,y-target.y)<target.r){updateScore(10);place();}
  }};
  loop(()=>{
    clearCanvas();
    ctx.strokeStyle="#ff5d9e";ctx.lineWidth=10;
    ctx.beginPath();ctx.arc(target.x,target.y,target.r,0,7);ctx.stroke();
    ctx.fillStyle="#b9ff3d";ctx.beginPath();ctx.arc(target.x,target.y,8,0,7);ctx.fill();
  });
}

function mazeGame(){
  const map=[
    "111111111111",
    "100000100001",
    "101110101101",
    "101000100001",
    "101011111101",
    "100010000001",
    "111011101101",
    "100000100001",
    "101111101101",
    "100000000001",
    "111111111111"
  ];
  let px=1,py=1,win=false;
  gameState={onClick(){}};
  loop(()=>{
    let nx=px,ny=py;
    if(keys.arrowup||keys.w)ny--;if(keys.arrowdown||keys.s)ny++;if(keys.arrowleft||keys.a)nx--;if(keys.arrowright||keys.d)nx++;
    if(nx!==px||ny!==py){if(map[ny]?.[nx]==="0"){px=nx;py=ny;}if(px===10&&py===9&&!win){win=true;updateScore(100);setTimeout(()=>showEnd("MAZE COMPLETE"),300)}keys={};}
    clearCanvas();
    const ox=30,oy=20,size=40;
    map.forEach((row,r)=>[...row].forEach((v,c)=>{ctx.fillStyle=v==="1"?"#17283b":"#0d1a2b";ctx.fillRect(ox+c*55,oy+r*40,52,37)}));
    ctx.fillStyle="#b9ff3d";ctx.fillRect(ox+10*55+10,oy+9*40+7,32,26);
    ctx.fillStyle="#42dbe8";ctx.beginPath();ctx.arc(ox+px*55+26,oy+py*40+18,12,0,7);ctx.fill();
  });
}

function dodgerGame(){
  let player={x:360,y:420}, rocks=[],frame=0;
  gameState={onClick(){}};
  loop(()=>{
    frame++;
    if(keys.arrowleft||keys.a)player.x-=6;if(keys.arrowright||keys.d)player.x+=6;
    if(keys.arrowup||keys.w)player.y-=6;if(keys.arrowdown||keys.s)player.y+=6;
    player.x=Math.max(20,Math.min(700,player.x));player.y=Math.max(30,Math.min(460,player.y));
    if(frame%28===0)rocks.push({x:30+Math.random()*660,y:-30,r:12+Math.random()*20,v:3+Math.random()*4});
    clearCanvas();
    rocks.forEach((r,i)=>{
      r.y+=r.v;
      ctx.fillStyle="#ff9d3d";ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.fill();
      if(Math.hypot(r.x-player.x,r.y-player.y)<r.r+16){showEnd("SHIP LOST");return}
      if(r.y>500)rocks.splice(i,1);
    });
    ctx.fillStyle="#42dbe8";ctx.beginPath();ctx.moveTo(player.x,player.y-20);ctx.lineTo(player.x-18,player.y+18);ctx.lineTo(player.x+18,player.y+18);ctx.closePath();ctx.fill();
    if(frame%20===0)updateScore(1);
  });
}

function twenty48Game(){
  let board=Array.from({length:4},()=>Array(4).fill(0));
  function add(){const empty=[];board.forEach((r,y)=>r.forEach((v,x)=>{if(!v)empty.push([x,y])}));if(empty.length){const[x,y]=empty[Math.floor(Math.random()*empty.length)];board[y][x]=Math.random()<.9?2:4}}
  add();add();
  function move(dx,dy){
    const old=board.map(r=>[...r]);
    for(let i=0;i<4;i++){
      let line=[];
      for(let n=0;n<4;n++){let x=dx? (dx>0?3-n:n):n,y=dy?(dy>0?3-n:n):i;if(dx===0)y=n,x=i;line.push(board[y][x]);}
      const vals=line.filter(v=>v);
      for(let n=0;n<vals.length-1;n++)if(vals[n]===vals[n+1]){vals[n]*=2;updateScore(vals[n]);vals.splice(n+1,1)}
      while(vals.length<4)vals.push(0);
      if(dx>0||dy>0)vals.reverse();
      vals.forEach((v,n)=>{let x=dx?(dx>0?3-n:n):n,y=dy?(dy>0?3-n:n):i;if(dx===0)y=n,x=i;board[y][x]=v});
    }
    if(JSON.stringify(old)!==JSON.stringify(board))add();
  }
  gameState={onClick(){}};
  function draw(){
    clearCanvas();
    board.forEach((r,y)=>r.forEach((v,x)=>{
      ctx.fillStyle=v?"#b9ff3d":"#17283b";ctx.fillRect(135+x*112,42+y*100,104,92);
      if(v)text(v,187+x*112,100+y*100,28,"#07111f");
    }));
  }
  draw();
  const onKey=e=>{
    if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","a","d","w","s"].includes(e.key)){
      if(e.key==="ArrowLeft"||e.key==="a")move(-1,0);if(e.key==="ArrowRight"||e.key==="d")move(1,0);
      if(e.key==="ArrowUp"||e.key==="w")move(0,-1);if(e.key==="ArrowDown"||e.key==="s")move(0,1);
      draw();
    }
  };
  document.addEventListener("keydown",onKey);
  gameState.timer=setTimeout(()=>{},0);
  gameState.clean=()=>document.removeEventListener("keydown",onKey);
}

function tictactoeGame(){
  let board=Array(9).fill("");
  function draw(){
    clearCanvas();
    ctx.strokeStyle="#314960";ctx.lineWidth=4;
    for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(240+i*80,80);ctx.lineTo(240+i*80,400);ctx.stroke();ctx.beginPath();ctx.moveTo(240,80+i*106);ctx.lineTo(560,80+i*106);ctx.stroke()}
    board.forEach((v,i)=>{if(v){text(v,280+(i%3)*80,150+Math.floor(i/3)*106,52,v==="X"?"#b9ff3d":"#ff5d9e")}});
  }
  function winner(b){
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return lines.find(l=>b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])?.[0];
  }
  gameState={onClick(x,y){
    const c=Math.floor((x-240)/80),r=Math.floor((y-80)/106);
    const i=r*3+c;
    if(c<0||c>2||r<0||r>2||board[i])return;
    board[i]="X";draw();
    if(winner(board)){updateScore(100);setTimeout(()=>showEnd("YOU WIN!"),250);return}
    const empty=board.map((v,i)=>v?"":i).filter(v=>v!== "");
    if(!empty.length){showEnd("DRAW");return}
    board[empty[Math.floor(Math.random()*empty.length)]]="O";draw();
    if(winner(board)){showEnd("AI WINS");}
  }};
  draw();
}

function mineGame(){
  let mines=new Set(),board=Array(100).fill(0),revealed=new Set();
  while(mines.size<12)mines.add(Math.floor(Math.random()*100));
  mines.forEach(i=>{const c=i%10,r=Math.floor(i/10);for(let y=r-1;y<=r+1;y++)for(let x=c-1;x<=c+1;x++){if(x>=0&&x<10&&y>=0&&y<10&&!mines.has(y*10+x))board[y*10+x]++}});
  function draw(){
    clearCanvas();
    for(let i=0;i<100;i++){const c=i%10,r=Math.floor(i/10),x=165+c*39,y=55+r*39;
      ctx.fillStyle=revealed.has(i)?"#314960":"#17283b";ctx.fillRect(x,y,36,36);
      if(revealed.has(i)&&!mines.has(i)&&board[i])text(board[i],x+18,y+27,16,"#b9ff3d");
      if(revealed.has(i)&&mines.has(i)){text("●",x+18,y+28,20,"#ff5d9e")}
    }
  }
  gameState={onClick(x,y){
    const c=Math.floor((x-165)/39),r=Math.floor((y-55)/39),i=r*10+c;
    if(c<0||c>9||r<0||r>9)return;
    if(mines.has(i)){revealed.add(i);draw();showEnd("MINE HIT");}
    else{revealed.add(i);updateScore(2);draw();if(revealed.size===88)showEnd("FIELD CLEARED")}
  }};
  draw();
}

function blockGame(){
  let board=Array.from({length:16},()=>Array(12).fill(0)),piece={x:5,y:0,t:0},frame=0;
  const shapes=[[[1,1],[1,1]],[[1,1,1,1]],[[1,1,1],[0,1,0]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
  gameState={onClick(){}};
  function fit(p){return p.shape.every(([x,y])=>{const bx=p.x+x,by=p.y+y;return bx>=0&&bx<12&&by<16&&(!board[by]||!board[by][bx])})}
  let shape=shapes[Math.floor(Math.random()*shapes.length)];
  piece.shape=shape;
  loop(()=>{
    frame++;
    if(keys.arrowleft||keys.a){piece.x--;if(!fit(piece))piece.x++}
    if(keys.arrowright||keys.d){piece.x++;if(!fit(piece))piece.x--}
    if(keys.arrowdown||keys.s&&frame%2===0){piece.y++;if(!fit(piece)){piece.y--;lock()}}
    if(frame%18===0){piece.y++;if(!fit(piece)){piece.y--;lock()}}
    keys.a=keys.d=false;clearCanvas();
    const ox=120,oy=12,size=30;
    board.forEach((r,y)=>r.forEach((v,x)=>{if(v){ctx.fillStyle="#7d55c8";ctx.fillRect(ox+x*size,oy+y*size,size-2,size-2)}}));
    piece.shape.forEach(([x,y])=>{ctx.fillStyle="#b9ff3d";ctx.fillRect(ox+(piece.x+x)*size,oy+(piece.y+y)*size,size-2,size-2)});
  });
  function lock(){
    piece.shape.forEach(([x,y])=>{if(piece.y+y>=0&&piece.y+y<16)board[piece.y+y][piece.x+x]=1});
    board=board.filter(row=>row.some(v=>!v));
    while(board.length<16)board.unshift(Array(12).fill(0));
    updateScore(10);piece={x:5,y:0,shape:shapes[Math.floor(Math.random()*shapes.length)]};
  }
}

function catchGame(){
  let player={x:360},items=[],frame=0;
  gameState={onClick(){}};
  loop(()=>{
    frame++;
    if(keys.arrowleft||keys.a)player.x-=7;if(keys.arrowright||keys.d)player.x+=7;
    player.x=Math.max(35,Math.min(685,player.x));
    if(frame%38===0)items.push({x:30+Math.random()*660,y:-20,bomb:Math.random()<.2});
    clearCanvas();
    items.forEach((it,i)=>{
      it.y+=5;
      ctx.fillStyle=it.bomb?"#ff5d9e":"#ffcf4a";
      ctx.beginPath();ctx.arc(it.x,it.y,it.bomb?16:12,0,7);ctx.fill();
      if(it.y>430&&Math.abs(it.x-player.x)<38){if(it.bomb)showEnd("BOMB!");else updateScore(10);items.splice(i,1)}
      if(it.y>480)items.splice(i,1);
    });
    ctx.fillStyle="#42dbe8";ctx.fillRect(player.x-35,440,70,18);
  });
}

function reactionGame(){
  let waiting=true, start=0,timeout;
  gameState={onClick(){
    if(waiting)return;
    updateScore(Math.max(1,100-Math.floor((Date.now()-start)/10)));showEnd("REACTION!");
  }};
  clearCanvas();
  ctx.fillStyle="#ff5d9e";ctx.fillRect(0,0,720,480);
  text("WAIT...",360,240,42,"#fff");
  timeout=setTimeout(()=>{
    waiting=false;start=Date.now();clearCanvas();
    ctx.fillStyle="#b9ff3d";ctx.fillRect(0,0,720,480);text("NOW!",360,240,48,"#07111f");
  },1200+Math.random()*2500);
  const key=(e)=>{
    if(e.code==="Space"){
      if(waiting){clearTimeout(timeout);showEnd("TOO SOON")}
      else{updateScore(Math.max(1,100-Math.floor((Date.now()-start)/10)));showEnd("REACTION!")}
    }
  };
  document.addEventListener("keydown",key,{once:true});
}

function wordGame(){
  const words=["nova","pixel","rocket","laser","galaxy","arcade","speed","combo","vector","portal"];
  let word=words[Math.floor(Math.random()*words.length)],input="";
  function draw(){
    clearCanvas();text("TYPE THIS WORD",360,90,18,"#98a7ba");text(word,360,210,64,"#b9ff3d");
    ctx.fillStyle="#17283b";ctx.fillRect(220,300,280,60);text(input||"...",360,342,30,input?"#42dbe8":"#98a7ba");
  }
  const key=e=>{
    if(e.key==="Enter"){
      if(input.toLowerCase()===word){updateScore(25);word=words[Math.floor(Math.random()*words.length)];input="";draw()}
      else{showEnd("TRY AGAIN");}
    }else if(e.key==="Backspace")input=input.slice(0,-1);
    else if(e.key.length===1&&input.length<12)input+=e.key;
    draw();
  };
  document.addEventListener("keydown",key);
  gameState.clean=()=>document.removeEventListener("keydown",key);
  draw();
}

function quizGame(){
  const questions=[
    ["Which planet is known as the Red Planet?","Mars","Venus","Jupiter"],
    ["How many sides does a hexagon have?","Six","Five","Eight"],
    ["Which ocean is the largest?","Pacific","Atlantic","Indian"],
    ["What does CPU stand for?","Central Processing Unit","Core Power Unit","Computer Primary Utility"],
    ["Which color is made by red and yellow?","Orange","Purple","Green"]
  ];
  let q=questions[Math.floor(Math.random()*questions.length)];
  function draw(){
    clearCanvas();text("TRIVIA",360,60,16,"#b9ff3d");text(q[0],360,150,25,"#fff");
    q.slice(1).forEach((a,i)=>{ctx.fillStyle="#17283b";ctx.fillRect(170+i*120,260,100,75);text(String.fromCharCode(65+i),220+i*120,307,22,"#42dbe8")});
  }
  gameState={onClick(x,y){
    if(y<260||y>335)return;
    const i=Math.floor((x-170)/120);
    if(i>=0&&i<3){
      if(i===0){updateScore(25);q=questions[Math.floor(Math.random()*questions.length)];draw()}
      else showEnd("WRONG!");
    }
  }};
  draw();
}

function rpsGame(){
  const choices=["ROCK","PAPER","SCISSORS"];
  function draw(){
    clearCanvas();
    choices.forEach((c,i)=>{
      ctx.fillStyle=i===0?"#ff9d3d":i===1?"#42dbe8":"#b9ff3d";
      ctx.fillRect(150+i*140,260,120,85);text(c,210+i*140,314,18,"#07111f");
    });
  }
  gameState={onClick(x,y){
    if(y<260||y>345)return;
    const i=Math.floor((x-150)/140);
    if(i<0||i>2)return;
    const ai=Math.floor(Math.random()*3);
    text(`YOU ${choices[i]} • AI ${choices[ai]}`,360,180,22,"#fff");
    if((i-ai+3)%3===1){updateScore(10);setTimeout(draw,500)}
    else if(i===ai){setTimeout(draw,500)}
    else showEnd("AI WINS");
  }};
  draw();
}
