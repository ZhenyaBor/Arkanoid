import { useRef, useEffect, useState } from 'react';

const BLOCK_WIDTH = 100;
const BLOCK_HEIGHT = 20;
const BOARD_WIDTH = 560;
const BOARD_HEIGHT = 300;
const BALL_DIAMETER = 20;
const PLAYER_STEP = 10;
const START_POSITION = [230, 10];
const BALL_START = [270, 40];

class Block {
  bottomLeft: number[];
  bottomRight: number[];
  topRight: number[];
  topLeft: number[];
  constructor(x: number, y: number) {
    this.bottomLeft = [x, y];
    this.bottomRight = [x + BLOCK_WIDTH, y];
    this.topLeft = [x, y + BLOCK_HEIGHT];
    this.topRight = [x + BLOCK_WIDTH, y + BLOCK_HEIGHT];
  }
}

const INITIAL_BLOCKS: Block[] = [
  new Block(10, 270), new Block(120, 270), new Block(230, 270),
  new Block(340, 270), new Block(450, 270),
  new Block(10, 240), new Block(120, 240), new Block(230, 240),
  new Block(340, 240), new Block(450, 240),
  new Block(10, 210), new Block(120, 210), new Block(230, 210),
  new Block(340, 210), new Block(450, 210),
];

export const useGame = () => {
  const appRef = useRef<HTMLDivElement>(null);
  const [score, setScore] = useState(0);
  const [lose, setLose] = useState(false);
  const [message, setMessage] = useState<string>('');

  const playerPos = useRef([...START_POSITION]);
  const ballPos = useRef([...BALL_START]);
  const xDir = useRef(-2);
  const yDir = useRef(2);
  const blocks = useRef<Block[]>([...INITIAL_BLOCKS]);
  const animationRef = useRef<number>();
  const isGameFinished = useRef(false);

  useEffect(() => {
    setLose(false);
    setScore(0);
    setMessage('');
    isGameFinished.current = false;
    blocks.current = [...INITIAL_BLOCKS];
    playerPos.current = [...START_POSITION];
    ballPos.current = [...BALL_START];
    xDir.current = -2;
    yDir.current = 2;

    const app = appRef.current;
    if (!app) return;
    app.innerHTML = '';

    blocks.current.forEach(block => {
      const blockEl = document.createElement('div');
      blockEl.className = 'block';
      blockEl.style.left = block.bottomLeft[0] + 'px';
      blockEl.style.bottom = block.bottomLeft[1] + 'px';
      app.appendChild(blockEl);
    });

    const playerEl = document.createElement('div');
    playerEl.className = 'user';
    playerEl.style.left = playerPos.current[0] + 'px';
    playerEl.style.bottom = playerPos.current[1] + 'px';
    app.appendChild(playerEl);

    const ballEl = document.createElement('div');
    ballEl.className = 'ball';
    ballEl.style.left = ballPos.current[0] + 'px';
    ballEl.style.bottom = ballPos.current[1] + 'px';
    app.appendChild(ballEl);

    const movePlayer = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          playerPos.current[0] = Math.max(0, playerPos.current[0] - PLAYER_STEP);
          break;
        case 'ArrowRight':
          playerPos.current[0] = Math.min(BOARD_WIDTH - BLOCK_WIDTH, playerPos.current[0] + PLAYER_STEP);
          break;
      }
      playerEl.style.left = playerPos.current[0] + 'px';
    };

    document.addEventListener('keydown', movePlayer);

    const checkCollisions = () => {
      const ballX = ballPos.current[0];
      const ballY = ballPos.current[1];

      blocks.current.forEach((block, i) => {
        if (
          ballX + BALL_DIAMETER > block.bottomLeft[0] &&
          ballX < block.bottomRight[0] &&
          ballY + BALL_DIAMETER > block.bottomLeft[1] &&
          ballY < block.topLeft[1]
        ) {
          const blockEls = Array.from(app.querySelectorAll('.block'));
          blockEls[i].remove();
          blocks.current.splice(i, 1);
          yDir.current = -yDir.current;
          setScore(prev => prev + 1);
        }
      });

      if (ballX <= 0 || ballX >= BOARD_WIDTH - BALL_DIAMETER) xDir.current = -xDir.current;
      if (ballY >= BOARD_HEIGHT - BALL_DIAMETER) yDir.current = -yDir.current;

      if (
        ballX + BALL_DIAMETER > playerPos.current[0] &&
        ballX < playerPos.current[0] + BLOCK_WIDTH &&
        ballY + BALL_DIAMETER > playerPos.current[1] &&
        ballY < playerPos.current[1] + BLOCK_HEIGHT
      ) {
        yDir.current = -yDir.current;
      }

      // Game Over
      if (ballY <= 0 && !isGameFinished.current) {
        setLose(true);
        isGameFinished.current = true;
        cancelAnimationFrame(animationRef.current!);
        setMessage('You Lose');
      }

      // Win
      if (blocks.current.length === 0 && !isGameFinished.current) {
        isGameFinished.current = true;
        cancelAnimationFrame(animationRef.current!);
        setMessage('You Win');

        // confetti
        const duration = 3 * 1000;
        const end = Date.now() + duration;
        const confettiInterval = setInterval(() => {
          // @ts-ignore
          window.confetti({ particleCount: 300, angle: 60 + Math.random() * 10, spread: 75, startVelocity: 60, origin: { x: 0, y: 0.6 } });
          // @ts-ignore
          window.confetti({ particleCount: 300, angle: 120 - Math.random() * 10, spread: 75, startVelocity: 60, origin: { x: 1, y: 0.6 } });
          if (Date.now() > end) clearInterval(confettiInterval);
        }, 800);
      }
    };

    const moveBall = () => {
      ballPos.current[0] += xDir.current;
      ballPos.current[1] += yDir.current;
      ballEl.style.left = ballPos.current[0] + 'px';
      ballEl.style.bottom = ballPos.current[1] + 'px';

      checkCollisions();

      if (!isGameFinished.current) animationRef.current = requestAnimationFrame(moveBall);
    };

    animationRef.current = requestAnimationFrame(moveBall);

    return () => {
      document.removeEventListener('keydown', movePlayer);
      cancelAnimationFrame(animationRef.current!);
      if (app) app.innerHTML = '';
    };
  }, []);

  return { appRef, score, lose, message };
};
