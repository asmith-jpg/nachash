const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const soundAh = document.getElementById("soundAh");
const soundWrong = document.getElementById("soundWrong");

const grid = 18.75; // 25% bigger than original
let count = 0;
let score = 0;
let gameOver = false;

const consonants = ["ב","ג","ד","ה","ז","ח","ט","י","כ","ל","מ","נ","ס","ע","פ","צ","ק","ר","ש","ת"];

const vowels = [
  { mark: "ַ", type: "ah", color: "aqua" },
  { mark: "ָ", type: "ah", color: "aqua" },
  { mark: "ֲ", type: "ah", color: "aqua" },
  { mark: "ִ", type: "i", color: "lime" },
  { mark: "ֹ", type: "o", color: "yellow" },
  { mark: "ֵ", type: "e", color: "gray" },
  { mark: "ֶ", type: "e", color: "red" },
  { mark: "ֻ", type: "u", color: "deepskyblue" }
];

function makeSyllable() {
  const letter = consonants[Math.floor(Math.random() * consonants.length)];
  const vowel = vowels[Math.floor(Math.random() * vowels.length)];
  return { text: letter + vowel.mark, type: vowel.type, color: vowel.color };
}

let snake = { x: 187.5, y: 187.5, dx: grid, dy: 0, cells: [], maxCells: 4 };
let foods = [];

function spawnFoods() {
  foods = [];
  for (let i = 0; i < 4; i++) {
    foods.push({ x: Math.floor(Math.random() * 20) * grid, y: Math.floor(Math.random() * 20) * grid, syl: makeSyllable() });
  }
}

function resetGame() {
  snake.x = 187.5;
  snake.y = 187.5;
  snake.cells = [];
  snake.maxCells = 4;
  snake.dx = grid;
  snake.dy = 0;
  score = 0;
  gameOver = false;
  scoreDisplay.innerText = "Score: 0";
  spawnFoods();
}

function loop() {
  requestAnimationFrame(loop);

  if (gameOver) {
    ctx.fillStyle = "white";
    ctx.font = "30px serif";
    ctx.textAlign = "center";
    ctx.fillText("Game Over", canvas.width/2, canvas.height/2);
    ctx.fillText("Press SPACE", canvas.width/2, canvas.height/2 + 30);
    return;
  }

  if (++count < 50) return;
  count = 0;

  ctx.clearRect(0,0,canvas.width,canvas.height);
  snake.x += snake.dx;
  snake.y += snake.dy;

  if (snake.x < 0 || snake.x >= canvas.width || snake.y < 0 || snake.y >= canvas.height) gameOver = true;

  snake.cells.unshift({ x: snake.x, y: snake.y });
  if (snake.cells.length > snake.maxCells) snake.cells.pop();

  ctx.font = "30px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  foods.forEach(food => ctx.fillText(food.syl.text, food.x + grid/2, food.y + grid/2));

  ctx.fillStyle = "lime";
  snake.cells.forEach((cell,index) => {
    ctx.fillRect(cell.x, cell.y, grid-1, grid-1);

    foods.forEach((food,i) => {
      if(cell.x===food.x && cell.y===food.y){
        if(food.syl.type==="ah"){
          snake.maxCells++;
          score++;
          soundAh.currentTime=0; soundAh.play();
        } else {
          snake.maxCells = Math.max(2, snake.maxCells-2);
          soundWrong.currentTime=0; soundWrong.play();
        }
        scoreDisplay.innerText="Score: "+score;
        foods.splice(i,1);
        spawnFoods();
      }
    });

    for(let i=index+1;i<snake.cells.length;i++){ if(cell.x===snake.cells[i].x && cell.y===snake.cells[i].y) gameOver=true;}
  });
}

document.addEventListener("keydown", e=>{
  if(e.code==="Space" && gameOver) resetGame();
  if(e.key==="ArrowLeft" && snake.dx===0){ snake.dx=-grid; snake.dy=0; }
  else if(e.key==="ArrowUp" && snake.dy===0){ snake.dy=-grid; snake.dx=0; }
  else if(e.key==="ArrowRight" && snake.dx===0){ snake.dx=grid; snake.dy=0; }
  else if(e.key==="ArrowDown" && snake.dy===0){ snake.dy=grid; snake.dx=0; }
});

resetGame();
requestAnimationFrame(loop);