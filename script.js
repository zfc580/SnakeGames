// 获取DOM元素
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const speedSlider = document.getElementById('speed');
const speedValue = document.getElementById('speed-value');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

// 游戏参数
const gridSize = 20;
const gridWidth = canvas.width / gridSize;
const gridHeight = canvas.height / gridSize;
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let gameSpeed = 5;
let gameInterval;
let gameRunning = false;
let gamePaused = false;

// 初始化游戏
function initGame() {
    // 初始化蛇
    snake = [
        { x: 5, y: 10 },
        { x: 4, y: 10 },
        { x: 3, y: 10 }
    ];
    
    // 初始化方向
    direction = 'right';
    nextDirection = 'right';
    
    // 初始化分数
    score = 0;
    scoreElement.textContent = score;
    
    // 生成食物
    generateFood();
    
    // 绘制游戏
    drawGame();
}

// 生成食物
function generateFood() {
    // 随机生成食物位置
    food = {
        x: Math.floor(Math.random() * gridWidth),
        y: Math.floor(Math.random() * gridHeight)
    };
    
    // 确保食物不会生成在蛇身上
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            break;
        }
    }
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#2ecc71' : '#27ae60';
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
        
        // 绘制蛇身边框
        ctx.strokeStyle = '#219653';
        ctx.strokeRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
    });
    
    // 绘制食物
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    const centerX = food.x * gridSize + gridSize / 2;
    const centerY = food.y * gridSize + gridSize / 2;
    const radius = gridSize / 2;
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
}

// 移动蛇
function moveSnake() {
    // 更新方向
    direction = nextDirection;
    
    // 获取蛇头
    const head = { x: snake[0].x, y: snake[0].y };
    
    // 根据方向移动蛇头
    switch (direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        scoreElement.textContent = score;
        
        // 生成新食物
        generateFood();
    } else {
        // 如果没有吃到食物，移除蛇尾
        snake.pop();
    }
    
    // 检查游戏是否结束
    if (isGameOver(head)) {
        clearInterval(gameInterval);
        gameRunning = false;
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        alert('游戏结束！你的分数是：' + score);
        return;
    }
    
    // 添加新蛇头
    snake.unshift(head);
    
    // 绘制游戏
    drawGame();
}

// 检查游戏是否结束
function isGameOver(head) {
    // 检查是否撞墙
    if (head.x < 0 || head.x >= gridWidth || head.y < 0 || head.y >= gridHeight) {
        return true;
    }
    
    // 检查是否撞到自己
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    
    return false;
}

// 处理键盘输入
function handleKeydown(e) {
    // 防止按键导致页面滚动
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
    }
    
    // 只有在游戏运行时才处理方向键
    if (!gameRunning || gamePaused) return;
    
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

// 处理触摸事件
let touchStartX = 0;
let touchStartY = 0;

function handleTouchStart(e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}

function handleTouchMove(e) {
    if (!gameRunning || gamePaused) return;
    
    e.preventDefault();
    
    const touchEndX = e.touches[0].clientX;
    const touchEndY = e.touches[0].clientY;
    
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;
    
    // 确定是水平滑动还是垂直滑动
    if (Math.abs(diffX) > Math.abs(diffY)) {
        // 水平滑动
        if (diffX > 0) {
            // 向右滑动
            if (direction !== 'left') nextDirection = 'right';
        } else {
            // 向左滑动
            if (direction !== 'right') nextDirection = 'left';
        }
    } else {
        // 垂直滑动
        if (diffY > 0) {
            // 向下滑动
            if (direction !== 'up') nextDirection = 'down';
        } else {
            // 向上滑动
            if (direction !== 'down') nextDirection = 'up';
        }
    }
    
    // 更新起始位置
    touchStartX = touchEndX;
    touchStartY = touchEndY;
}

// 开始游戏
function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    gamePaused = false;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    
    // 设置游戏速度
    const intervalTime = 1000 / gameSpeed;
    gameInterval = setInterval(moveSnake, intervalTime);
}

// 暂停游戏
function pauseGame() {
    if (!gameRunning || gamePaused) return;
    
    clearInterval(gameInterval);
    gamePaused = true;
    pauseBtn.textContent = '继续';
    pauseBtn.onclick = resumeGame;
}

// 继续游戏
function resumeGame() {
    if (!gameRunning || !gamePaused) return;
    
    gamePaused = false;
    pauseBtn.textContent = '暂停';
    pauseBtn.onclick = pauseGame;
    
    // 设置游戏速度
    const intervalTime = 1000 / gameSpeed;
    gameInterval = setInterval(moveSnake, intervalTime);
}

// 重置游戏
function resetGame() {
    clearInterval(gameInterval);
    gameRunning = false;
    gamePaused = false;
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.textContent = '暂停';
    pauseBtn.onclick = pauseGame;
    initGame();
}

// 更新速度
function updateSpeed() {
    gameSpeed = parseInt(speedSlider.value);
    speedValue.textContent = gameSpeed;
    
    // 如果游戏正在运行，更新游戏速度
    if (gameRunning && !gamePaused) {
        clearInterval(gameInterval);
        const intervalTime = 1000 / gameSpeed;
        gameInterval = setInterval(moveSnake, intervalTime);
    }
}

// 添加事件监听器
document.addEventListener('keydown', handleKeydown);
canvas.addEventListener('touchstart', handleTouchStart, false);
canvas.addEventListener('touchmove', handleTouchMove, false);
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
speedSlider.addEventListener('input', updateSpeed);

// 初始化游戏
initGame();