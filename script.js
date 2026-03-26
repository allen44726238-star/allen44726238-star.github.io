const BOARD_SIZE = 15;
let board = [];
let currentPlayer = 'black'; // 'black' 或 'white'
let gameActive = true;

const boardElement = document.getElementById('board');
const statusText = document.getElementById('status-text');
const restartBtn = document.getElementById('restart-btn');

function initGame() {
    boardElement.innerHTML = '';
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
    currentPlayer = 'black';
    gameActive = true;
    updateStatus();

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            
            // 處理邊緣十字線，讓棋盤邊框不會超出，精確模擬棋盤交叉點
            if (col === 0) cell.style.setProperty('--line-left', '50%');
            if (col === BOARD_SIZE - 1) cell.style.setProperty('--line-right', '50%');
            if (row === 0) cell.style.setProperty('--line-top', '50%');
            if (row === BOARD_SIZE - 1) cell.style.setProperty('--line-bottom', '50%');

            cell.addEventListener('click', () => handleCellClick(row, col));
            cell.addEventListener('mouseenter', () => handleMouseEnter(cell, row, col));
            cell.addEventListener('mouseleave', () => handleMouseLeave(cell));

            boardElement.appendChild(cell);
        }
    }
}

function handleCellClick(row, col) {
    if (!gameActive || board[row][col]) return;

    // 落子
    board[row][col] = currentPlayer;
    renderPiece(row, col, currentPlayer);

    // 檢查勝負
    if (checkWin(row, col, currentPlayer)) {
        gameActive = false;
        const color = currentPlayer === 'black' ? '#222' : '#888';
        const name = currentPlayer === 'black' ? '黑子' : '白子';
        statusText.innerHTML = `<span style="color: ${color}; font-size: 1.2em;">🎉 ${name} 獲勝！</span>`;
        return;
    }

    // 換手
    currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
    updateStatus();
}

function handleMouseEnter(cell, row, col) {
    if (!gameActive || board[row][col]) return;
    
    // 建立預覽提示
    const preview = document.createElement('div');
    preview.classList.add('piece-preview');
    cell.classList.add(`hover-${currentPlayer}`);
    cell.appendChild(preview);
}

function handleMouseLeave(cell) {
    // 移除預覽提示
    const preview = cell.querySelector('.piece-preview');
    if (preview) {
        cell.removeChild(preview);
    }
    cell.classList.remove('hover-black', 'hover-white');
}

function renderPiece(row, col, player) {
    const index = row * BOARD_SIZE + col;
    const cell = boardElement.children[index];
    
    // 落子前先清除目前的 hover 預覽
    handleMouseLeave(cell);

    const piece = document.createElement('div');
    piece.classList.add('piece', player);
    cell.appendChild(piece);
}

function updateStatus() {
    const name = currentPlayer === 'black' ? '黑子' : '白子';
    const color = currentPlayer === 'black' ? '#000' : '#666';
    statusText.innerHTML = `當前輪到：<span style="color: ${color}; font-weight: bold;">${name}</span>`;
}

function checkWin(row, col, player) {
    // 四個檢查方向：水平、垂直、左上到右下斜線、右上到左下斜線
    const directions = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1]
    ];

    for (const [dx, dy] of directions) {
        let count = 1; // 包含剛下的那一子

        // 分別往正方向與反方向累加相連的相同棋子
        count += countPieces(row, col, dx, dy, player);
        count += countPieces(row, col, -dx, -dy, player);

        if (count >= 5) {
            return true;
        }
    }
    return false;
}

function countPieces(row, col, dx, dy, player) {
    let r = row + dx;
    let c = col + dy;
    let count = 0;

    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player) {
        count++;
        r += dx;
        c += dy;
    }

    return count;
}

restartBtn.addEventListener('click', initGame);

// 遊戲載入完成後初始化
initGame();
