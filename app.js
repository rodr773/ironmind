import { Chess } from "chess.js";

const games = [
  {id:"chess",name:"Chess",type:"STRATEGY",icon:"♞",desc:"Plan ahead, spot tactics, and outthink your opponent.",tag:"Strategy",lessons:["The goal is to checkmate the opposing king. Protect your own king at all times.","Each piece moves differently: pawns move forward, rooks move straight, bishops move diagonally, knights jump in an L-shape, and queens combine rook and bishop movement.","Develop knights and bishops early, then try to control the centre of the board.","Castling helps move your king to safety and brings a rook into the game."],tip:"Before every move, ask: what is my opponent threatening?"},
  {id:"sudoku",name:"Sudoku",type:"LOGIC",icon:"▦",desc:"Use deduction to complete the grid without repeating numbers.",tag:"Logic",lessons:["Fill every row, column, and 3×3 box with digits 1 through 9.","A digit can appear only once in each row, column, and 3×3 box.","Start with the row, column, or box that has the fewest empty cells.","Use elimination: if a number already appears in a row, it cannot go in another cell of that row."],tip:"Look for a cell with only one possible number before guessing."},
  {id:"memory",name:"Memory Match",type:"MEMORY",icon:"▣",desc:"Find matching pairs and train your short-term memory.",tag:"Memory",lessons:["Cards are placed face down in a grid.","Turn over two cards on each turn.","If the symbols match, the pair stays revealed. If not, remember their locations as they turn back.","Try to remember both the symbol and its position."],tip:"Build a mental map of the board instead of memorising random cards."},
  {id:"tictactoe",name:"Tic-Tac-Toe",type:"TACTICS",icon:"×",desc:"Create a line of three while blocking your opponent.",tag:"Tactics",lessons:["Players take turns marking an empty square with X or O.","The first player to make a horizontal, vertical, or diagonal line of three wins.","If you cannot win on your next move, block an opponent's immediate winning line.","The centre square is valuable because it belongs to four possible winning lines."],tip:"Check for an immediate win first, then check whether you must block."},
  {id:"puzzle",name:"15 Puzzle",type:"SPATIAL",icon:"▤",desc:"Slide numbered tiles into order using as few moves as you can.",tag:"Spatial",lessons:["The board contains numbered tiles and one empty space.","Slide a tile next to the empty space into that space.","Arrange the numbers in ascending order, with the empty space last.","Solve one row at a time and avoid undoing finished sections."],tip:"Plan the position of the empty space before moving a tile."},
  {id:"nonogram",name:"Mini Nonogram",type:"PATTERNS",icon:"▦",desc:"Reveal a hidden picture using row and column clues.",tag:"Patterns",lessons:["Each clue tells you the lengths of consecutive filled cells in that row or column.","For example, a clue of 3 means three filled cells together.","A clue of 2,1 means two filled cells, at least one empty cell, then one filled cell.","Use both row and column clues together to confirm each square."],tip:"Mark certain squares first, then use them to narrow down crossing clues."}
];

const grid=document.querySelector("#game-grid");
const modal=document.querySelector("#modal");
const playPanel=document.querySelector("#play-panel");
const learnPanel=document.querySelector("#learn-panel");
let active=null, chess=null, chessSelected=null, memoryState=null, tttState=null, puzzleState=null, nonoState=null;

document.querySelectorAll("[data-game]").forEach(button=>{
 button.addEventListener("click",()=>openGame(button.dataset.game));
});
function openGame(id){active=games.find(g=>g.id===id);document.querySelector("#modal-category").textContent=active.type+" LAB";document.querySelector("#modal-title").textContent=active.name;document.querySelector("#modal-desc").textContent=active.desc;modal.hidden=false;showTab("play");renderGame();}
function showTab(tab){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));playPanel.hidden=tab!=="play";learnPanel.hidden=tab!=="learn";if(tab==="learn")renderLessons();}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelector("#close-modal").addEventListener("click",()=>modal.hidden=true);
modal.addEventListener("click",e=>{if(e.target===modal)modal.hidden=true;});
document.addEventListener("keydown",e=>{if(e.key==="Escape")modal.hidden=true;});
function renderLessons(){learnPanel.innerHTML=`<ol class="lesson-list">${active.lessons.map(x=>`<li>${x}</li>`).join("")}</ol><div class="lesson-tip"><b>IronMind tip</b><br>${active.tip}</div><p class="muted">Read a lesson, switch to Play, and practise what you learned.</p>`;}
function renderGame(){playPanel.innerHTML="";if(active.id==="chess")void initChess();if(active.id==="sudoku")initSudoku();if(active.id==="memory")initMemory();if(active.id==="tictactoe")initTtt();if(active.id==="puzzle")initPuzzle();if(active.id==="nonogram")initNonogram();}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function controls(items){const row=el("div","game-controls");items.forEach(([label,fn])=>{const b=el("button","small-btn",label);b.onclick=fn;row.append(b);});playPanel.append(row);}
function status(text){let s=playPanel.querySelector(".game-status");if(!s){s=el("p","game-status");playPanel.prepend(s);}s.textContent=text;}

async function initChess(){
 let Chess;
 try {
   ({ Chess } = await import("https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm"));
 } catch (error) {
   playPanel.innerHTML = '<p class="game-status">Chess could not load because the chess library is unavailable. Check your internet connection and reload the page. The other games and lessons still work.</p>';
   return;
 }
 chess=new Chess();chessSelected=null;const area=el("div","game-area"),board=el("div","board-chess"),s=el("p","game-status","White to move");playPanel.append(s,area);area.append(board);
 const symbols={wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟"};
 function draw(){board.innerHTML="";const b=chess.board();b.forEach((rank,r)=>rank.forEach((p,c)=>{const sq=String.fromCharCode(97+c)+(8-r),btn=el("button","chess-square "+((r+c)%2?"dark":"light"),p?symbols[p.color+p.type]:"");if(chessSelected===sq)btn.classList.add("selected");if(chessSelected&&chess.moves({square:chessSelected,verbose:true}).some(m=>m.to===sq))btn.classList.add("legal");btn.onclick=()=>{if(chess.isGameOver())return;const piece=chess.get(sq);if(chessSelected&&chess.moves({square:chessSelected,verbose:true}).some(m=>m.to===sq)){const moving=chess.get(chessSelected);let promotion="q";if(moving?.type==="p"&&sq[1]==="8"){const ans=prompt("Promote to q, r, b, or n?","q");promotion=["q","r","b","n"].includes((ans||"q").toLowerCase())?(ans||"q").toLowerCase():"q";}chess.move({from:chessSelected,to:sq,promotion});chessSelected=null;draw();if(!chess.isGameOver())setTimeout(aiChessMove,220);return;}chessSelected=piece&&piece.color===chess.turn()?sq:null;draw();};board.append(btn);}));s.textContent=chess.isCheckmate()?"Checkmate!":chess.isDraw()?"Draw.":(chess.turn()==="w"?"White":"Black")+(chess.isCheck()?" is in check":" to move");}
 function aiChessMove(){if(chess.isGameOver())return;const moves=chess.moves({verbose:true});let best=moves[0],score=-Infinity;for(const m of moves){chess.move(m);let val=0;chess.board().flat().forEach(p=>{if(p)val+=(p.color==="b"?1:-1)*({p:1,n:3,b:3,r:5,q:9,k:0}[p.type]);});chess.undo();if(val>score){score=val;best=m;}}if(best)chess.move(best);draw();}
 controls([["New game",()=>{chess.reset();chessSelected=null;draw();}]]);draw();
}

function initSudoku(){
 const puzzle=[5,3,0,0,7,0,0,0,0,6,0,0,1,9,5,0,0,0,0,9,8,0,0,0,0,6,0,8,0,0,0,6,0,0,0,3,4,0,0,8,0,3,0,0,1,7,0,0,0,2,0,0,0,6,0,6,0,0,0,0,2,8,0,0,0,0,4,1,9,0,0,5,0,0,0,0,8,0,0,7,9];
 const area=el("div","game-area"),board=el("div","sudoku");playPanel.append(area);area.append(board);
 puzzle.forEach((v,i)=>{const input=el("input");input.inputMode="numeric";input.maxLength=1;input.value=v||"";input.disabled=!!v;input.setAttribute("aria-label",`Row ${Math.floor(i/9)+1}, column ${i%9+1}`);input.addEventListener("input",()=>{input.value=input.value.replace(/[^1-9]/g,"").slice(0,1);});board.append(input);});
 const check=()=>{const vals=[...board.children].map(x=>Number(x.value)||0);let valid=true;for(let r=0;r<9;r++){const row=vals.slice(r*9,r*9+9);if(new Set(row.filter(Boolean)).size!==row.filter(Boolean).length)valid=false;}for(let c=0;c<9;c++){const col=Array.from({length:9},(_,r)=>vals[r*9+c]).filter(Boolean);if(new Set(col).size!==col.length)valid=false;}status(valid&&vals.every(Boolean)?"Great work — no repeated numbers detected!":"Keep going. Check each row and column for duplicates or empty cells.");};
 controls([["Check grid",check],["Reset",()=>{[...board.children].forEach((x,i)=>{if(!puzzle[i])x.value="";});status("Grid reset.");}]]);status("Fill the empty cells with digits 1–9.");
}

function initMemory(){
 const icons=["✦","●","▲","◆","☾","✿","✚","⬟"];let deck=[...icons,...icons].sort(()=>Math.random()-.5);memoryState={deck,open:[],matched:[],moves:0,lock:false};const area=el("div","game-area"),board=el("div","memory-grid");playPanel.append(area);area.append(board);
 function draw(){board.innerHTML="";deck.forEach((v,i)=>{const b=el("button","memory-card",memoryState.open.includes(i)||memoryState.matched.includes(i)?v:"?");if(memoryState.open.includes(i))b.classList.add("revealed");if(memoryState.matched.includes(i))b.classList.add("matched");b.disabled=memoryState.matched.includes(i)||memoryState.lock;b.onclick=()=>flip(i);board.append(b);});status(`Moves: ${memoryState.moves} · Matched: ${memoryState.matched.length/2}/8`);}
 function flip(i){if(memoryState.open.includes(i)||memoryState.matched.includes(i)||memoryState.lock)return;memoryState.open.push(i);if(memoryState.open.length===2){memoryState.moves++;if(deck[memoryState.open[0]]===deck[memoryState.open[1]]){memoryState.matched.push(...memoryState.open);memoryState.open=[];}else{memoryState.lock=true;setTimeout(()=>{memoryState.open=[];memoryState.lock=false;draw();},750);}}draw();}
 controls([["Restart",()=>{initMemory();}]]);draw();
}
function initTtt(){tttState={cells:Array(9).fill(""),turn:"X",done:false};const area=el("div","game-area"),board=el("div","ttt-grid");playPanel.append(area);area.append(board);const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 function result(){const line=wins.find(a=>tttState.cells[a[0]]&&a.every(i=>tttState.cells[i]===tttState.cells[a[0]]));if(line){tttState.done=true;return `${tttState.cells[line[0]]} wins!`;}if(tttState.cells.every(Boolean)){tttState.done=true;return "It's a draw!";}return `${tttState.turn}'s turn`;}
 function draw(){board.innerHTML="";tttState.cells.forEach((v,i)=>{const b=el("button","ttt-cell",v);b.onclick=()=>{if(v||tttState.done||tttState.turn!=="X")return;tttState.cells[i]="X";let msg=result();if(!tttState.done){const empty=tttState.cells.map((x,j)=>x?null:j).filter(x=>x!==null);if(empty.length){const choice=empty.find(j=>wins.some(a=>a.includes(j)&&a.filter(k=>tttState.cells[k]==="O").length===2&&!a.some(k=>tttState.cells[k]==="X")))??empty[Math.floor(Math.random()*empty.length)];tttState.cells[choice]="O";tttState.turn="X";msg=result();}}status(msg);draw();};board.append(b);});status(result());}
 controls([["New round",()=>initTtt()]]);draw();
}
function initPuzzle(){const solved=Array.from({length:15},(_,i)=>i+1).concat(0);puzzleState=solved.slice();for(let k=0;k<80;k++){const z=puzzleState.indexOf(0),opts=[z%4?z-1:-1,z%4<3?z+1:-1,z>3?z-4:-1,z<12?z+4:-1].filter(x=>x>=0);const n=opts[Math.floor(Math.random()*opts.length)];[puzzleState[z],puzzleState[n]]=[puzzleState[n],puzzleState[z]];}const area=el("div","game-area"),board=el("div","puzzle-grid");playPanel.append(area);area.append(board);let moves=0;
 function draw(){board.innerHTML="";puzzleState.forEach((v,i)=>{const b=el("button","puzzle-cell"+(!v?" empty":""),v||"");b.disabled=!v;b.onclick=()=>{const z=puzzleState.indexOf(0);if([z-1,z+1,z-4,z+4].includes(i)&&Math.abs((i%4)-(z%4))+Math.abs(Math.floor(i/4)-Math.floor(z/4))===1){[puzzleState[z],puzzleState[i]]=[puzzleState[i],puzzleState[z]];moves++;draw();}};board.append(b);});status(puzzleState.every((v,i)=>v===solved[i])?"Solved!":`Moves: ${moves} · Arrange the tiles from 1 to 15.`);}
 controls([["Shuffle",()=>initPuzzle()]]);draw();
}
function initNonogram(){const solution=[0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,1,0,0,0,1,0,0];nonoState=Array(25).fill(false);const area=el("div","game-area"),board=el("div","nonogram");playPanel.append(area);area.append(board);function draw(){board.innerHTML="";nonoState.forEach((v,i)=>{const b=el("button","nono-cell"+(v?" filled":""));b.onclick=()=>{nonoState[i]=!nonoState[i];draw();};board.append(b);});if(nonoState.every((v,i)=>v===!!solution[i]))status("Solved — you revealed the pattern!");else status("Fill the cells to reveal the hidden pattern. Row clues: 1 3 5 3 1.");}controls([["Clear",()=>{nonoState.fill(false);draw();}]]);draw();}

// Discovery tools and lightweight local progress.
const searchBox=document.querySelector("#game-search");
const filterButtons=[...document.querySelectorAll(".filter-pill")];
let currentFilter="all";
function filterGameCards(){
 const q=(searchBox?.value||"").trim().toLowerCase();
 document.querySelectorAll(".game-card").forEach(card=>{
   const text=card.textContent.toLowerCase();
   const category=(card.querySelector(".game-type")?.textContent||"").toLowerCase();
   const categoryMatch=currentFilter==="all"||category.includes(currentFilter);
   card.hidden=!(text.includes(q)&&categoryMatch);
 });
}
searchBox?.addEventListener("input",filterGameCards);
filterButtons.forEach(btn=>btn.addEventListener("click",()=>{
 currentFilter=btn.dataset.filter;filterButtons.forEach(x=>x.classList.toggle("active",x===btn));filterGameCards();
}));
const menuButton=document.querySelector("#mobile-menu"),mobileNav=document.querySelector("#mobile-nav");
menuButton?.addEventListener("click",()=>{const open=mobileNav.hidden;mobileNav.hidden=!open;menuButton.setAttribute("aria-expanded",String(open));menuButton.textContent=open?"×":"☰";});
mobileNav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{mobileNav.hidden=true;menuButton?.setAttribute("aria-expanded","false");menuButton.textContent="☰";}));
let openedCount=Number(localStorage.getItem("ironmind-opened-games")||0);
function updateProgress(){const n=document.querySelector("#games-played");if(n)n.textContent=openedCount;const f=document.querySelector("#progress-fill");if(f)f.style.width=Math.min(100,openedCount*10)+"%";}
updateProgress();
const originalOpenGame=openGame;
openGame=function(id){openedCount++;localStorage.setItem("ironmind-opened-games",String(openedCount));updateProgress();originalOpenGame(id);};
