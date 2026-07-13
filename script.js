document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('tetris');
    const context = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const levelElement = document.getElementById('level');

    const ROWS = 20;
    const COLS = 10;
    const BLOCK_SIZE = 30;

    let score = 0;
    let level = 1;
    let gameOver = false;

    // Цвета для фигур
    const COLORS = [
        null,
        '#FF0D72', // I
        '#0DC2FF', // J
        '#0DFF72', // L
        '#F538FF', // O
        '#FF8E0D', // S
        '#FFE138', // T
        '#3877FF'  // Z
    ];

    // Фигуры тетриса
    const SHAPES = [
        null,
        [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
        [[2, 0, 0], [2, 2, 2], [0, 0, 0]], // J
        [[0, 0, 3], [3, 3, 3], [0, 0, 0]], // L
        [[0, 4, 4], [0, 4, 4], [0, 0, 0]], // O
        [[0, 5, 5], [5, 5, 0], [0, 0, 0]], // S
        [[0, 6, 0], [6, 6, 6], [0, 0, 0]], // T
        [[7, 7, 0], [0, 7, 7], [0, 0, 0]]  // Z
    ];

    // Создаем пустую игровую доску
    const createBoard = () => {
        const board = [];
        for (let row = 0; row < ROWS; row++) {
            board.push(new Array(COLS).fill(0));
        }
        return board;
    };

    let board = createBoard();

    // Создаем новую фигуру
    const createPiece = () => {
        const piece = {
            shape: SHAPES[Math.floor(Math.random() * 7) + 1],
            x: Math.floor(COLS / 2) - 1,
            y: 0
        };
        return piece;
    };

    let piece = createPiece();

    // Отрисовка игровой доски
    const drawBoard = () => {
        context.clearRect(0, 0, canvas.width, canvas.height);
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                if (board[row][col]) {
                    context.fillStyle = COLORS[board[row][col]];
                    context.fillRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                    context.strokeStyle = '#000';
                    context.strokeRect(col * BLOCK_SIZE, row * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
                }
            }
        }
    };

    // Отрисовка текущей фигуры
    const drawPiece = () => {
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    context.fillStyle = COLORS[piece.shape[row][col]];
                    context.fillRect(
                        (piece.x + col) * BLOCK_SIZE,
                        (piece.y + row) * BLOCK_SIZE,
                        BLOCK_SIZE,
                        BLOCK_SIZE
                    );
                    context.strokeStyle = '#000';
                    context.strokeRect(
                        (piece.x + col) * BLOCK_SIZE,
                        (piece.y + row) * BLOCK_SIZE,
                        BLOCK_SIZE,
                        BLOCK_SIZE
                    );
                }
            }
        }
    };

    // Проверка столкновений
    const collision = () => {
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (
                    piece.shape[row][col] !== 0 &&
                    (board[piece.y + row] === undefined ||
                        board[piece.y + row][piece.x + col] === undefined ||
                        board[piece.y + row][piece.x + col] !== 0)
                ) {
                    return true;
                }
            }
        }
        return false;
    };

    // Объединение фигуры с доской
    const mergePiece = () => {
        for (let row = 0; row < piece.shape.length; row++) {
            for (let col = 0; col < piece.shape[row].length; col++) {
                if (piece.shape[row][col]) {
                    board[piece.y + row][piece.x + col] = piece.shape[row][col];
                }
            }
        }
    };

    // Поворот фигуры
    const rotatePiece = () => {
        const newShape = [];
        for (let col = 0; col < piece.shape[0].length; col++) {
            const newRow = [];
            for (let row = piece.shape.length - 1; row >= 0; row--) {
                newRow.push(piece.shape[row][col]);
            }
            newShape.push(newRow);
        }

        const oldShape = piece.shape;
        piece.shape = newShape;

        if (collision()) {
            piece.shape = oldShape;
        }
    };

    // Очистка заполненных строк
    const clearLines = () => {
        for (let row = ROWS - 1; row >= 0; row--) {
            if (board[row].every(cell => cell !== 0)) {
                board.splice(row, 1);
                board.unshift(new Array(COLS).fill(0));
                score += 10 * level;
                scoreElement.textContent = score;

                // Увеличение уровня каждые 100 очков
                if (score >= level * 100) {
                    level++;
                    levelElement.textContent = level;
                }
            }
        }
    };

    // Основной игровой цикл
    const gameLoop = () => {
        if (gameOver) return;

        // Опускаем фигуру вниз
        piece.y++;
        if (collision()) {
            piece.y--;
            mergePiece();
            clearLines();

            // Создаем новую фигуру
            piece = createPiece();
            if (collision()) {
                gameOver = true;
                alert('Игра окончена! Ваш счет: ' + score);
            }
        }

        drawBoard();
        drawPiece();
    };

    // Управление с клавиатуры
    document.addEventListener('keydown', (event) => {
        if (gameOver) return;

        // Преобразуем ключ в нижний регистр для унификации
        const key = event.key.toLowerCase();

        // Отладочный вывод для проверки нажатых клавиш
        console.log('Key pressed:', key);

        switch (key) {
            case 'arrowleft':
            case 'a':
                piece.x--;
                if (collision()) {
                    piece.x++;
                }
                break;
            case 'arrowright':
            case 'd':
                piece.x++;
                if (collision()) {
                    piece.x--;
                }
                break;
            case 'arrowdown':
            case 's':
                piece.y++;
                if (collision()) {
                    piece.y--;
                }
                break;
            case 'arrowup':
            case 'w':
                rotatePiece();
                break;
        }

        drawBoard();
        drawPiece();
    });

    // Запуск игры
    setInterval(gameLoop, 500 / level);
});

// Переключение темы
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Проверяем текущую тему
const isDarkTheme = () => {
    return body.classList.contains('dark-theme');
};

// Применяем тему
const applyTheme = (dark) => {
    if (dark) {
        body.classList.add('dark-theme');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        body.classList.remove('dark-theme');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
};

// Переключаем тему
const toggleTheme = () => {
    const dark = !isDarkTheme();
    applyTheme(dark);
};

// Инициализируем тему в зависимости от настроек устройства
const initTheme = () => {
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDarkScheme);
};

// Инициализируем тему
initTheme();
// Обработчик события для кнопки переключения темы
themeToggle.addEventListener('click', toggleTheme);

