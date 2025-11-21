import { StatusBar } from "expo-status-bar";
import { useState, useEffect, useRef } from "react";
import { View, StyleSheet, Dimensions, Text, TouchableWithoutFeedback } from "react-native";
import { Accelerometer } from 'expo-sensors';

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");
const PLAYER_WIDTH = 50;
const PLAYER_HEIGHT = 50;
const BULLET_WIDTH = 10;
const BULLET_HEIGHT = 20;
const ENEMY_WIDTH = 40;
const ENEMY_HEIGHT = 40;

// Base stats
const BASE_ENEMY_SPEED = 4;
const BASE_SPAWN_RATE = 1000;
const BULLET_SPEED = 12;

export default function App() {
  const [playerX, setPlayerX] = useState((screenWidth - PLAYER_WIDTH) / 2);
  const [bullets, setBullets] = useState([]);
  const [enemies, setEnemies] = useState([]);
  const [particles, setParticles] = useState([]);
  const [stars, setStars] = useState([]);
  const [gameState, setGameState] = useState('START'); 
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);

  const playerXRef = useRef((screenWidth - PLAYER_WIDTH) / 2);
  const bulletsRef = useRef([]);
  const enemiesRef = useRef([]);
  const particlesRef = useRef([]);
  const starsRef = useRef([]);
  const scoreRef = useRef(0);
  const levelRef = useRef(1);
  const requestRef = useRef();
  const lastSpawnTime = useRef(0);


  useEffect(() => {
    const initialStars = [];
    for (let i = 0; i < 50; i++) {
      initialStars.push({
        id: i,
        x: Math.random() * screenWidth,
        y: Math.random() * screenHeight,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 3 + 1,
        opacity: Math.random(),
      });
    }
    starsRef.current = initialStars;
    setStars(initialStars);
  }, []);

  useEffect(() => {
    Accelerometer.setUpdateInterval(16);
    const sub = Accelerometer.addListener(({ x }) => {
      if (gameState !== 'PLAYING') return;

      setPlayerX(prev => {
        const newX = prev + x * 35; 
        const clampedX = Math.max(0, Math.min(screenWidth - PLAYER_WIDTH, newX));
        playerXRef.current = clampedX;
        return clampedX;
      });
    });
    return () => sub && sub.remove();
  }, [gameState]);

  const startGame = () => {
    setGameState('PLAYING');
    setScore(0);
    setLevel(1);
    setBullets([]);
    setEnemies([]);
    setParticles([]);

    scoreRef.current = 0;
    levelRef.current = 1;
    bulletsRef.current = [];
    enemiesRef.current = [];
    particlesRef.current = [];
    lastSpawnTime.current = Date.now();

    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const gameOver = () => {
    setGameState('GAMEOVER');
    cancelAnimationFrame(requestRef.current);
  };

  const createExplosion = (x, y, color) => {
    for (let i = 0; i < 8; i++) {
      particlesRef.current.push({
        id: Math.random(),
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color,
      });
    }
  };

  const gameLoop = () => {
    const now = Date.now();

    // Difficulty Scaling
    const currentLevel = Math.floor(scoreRef.current / 100) + 1;
    if (currentLevel !== levelRef.current) {
      levelRef.current = currentLevel;
      setLevel(currentLevel);
    }

    const enemySpeed = BASE_ENEMY_SPEED + (currentLevel - 1) * 0.5;
    const spawnRate = Math.max(200, BASE_SPAWN_RATE - (currentLevel - 1) * 50);

    // Spawn Enemies
    if (now - lastSpawnTime.current > spawnRate) {
      const newEnemy = {
        id: now,
        x: Math.random() * (screenWidth - ENEMY_WIDTH),
        y: -ENEMY_HEIGHT,
        type: Math.random() > 0.8 ? 'elite' : 'normal', // 20% chance for elite enemy
      };
      enemiesRef.current.push(newEnemy);
      lastSpawnTime.current = now;
    }

    // Update Stars (Background)
    starsRef.current = starsRef.current.map(s => {
      let newY = s.y + s.speed + (currentLevel * 0.5); // Stars move faster at higher levels
      if (newY > screenHeight) newY = 0;
      return { ...s, y: newY };
    });

    // Update Bullets
    bulletsRef.current = bulletsRef.current
      .map(b => ({ ...b, y: b.y - BULLET_SPEED }))
      .filter(b => b.y + BULLET_HEIGHT > 0);

    // Update Enemies
    enemiesRef.current = enemiesRef.current
      .map(e => ({ ...e, y: e.y + enemySpeed }))
      .filter(e => e.y < screenHeight);

    // Update Particles
    particlesRef.current = particlesRef.current
      .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, life: p.life - 0.05 }))
      .filter(p => p.life > 0);

    // Collision Detection
    // Bullet hits Enemy
    bulletsRef.current.forEach(b => {
      enemiesRef.current.forEach(e => {
        if (
          !b.hit && !e.hit &&
          b.x < e.x + ENEMY_WIDTH &&
          b.x + BULLET_WIDTH > e.x &&
          b.y < e.y + ENEMY_HEIGHT &&
          b.y + BULLET_HEIGHT > e.y
        ) {
          // Hit!
          b.hit = true;
          e.hit = true;
          scoreRef.current += e.type === 'elite' ? 20 : 10;
          createExplosion(e.x + ENEMY_WIDTH / 2, e.y + ENEMY_HEIGHT / 2, e.type === 'elite' ? '#ffd700' : '#e94560');
        }
      });
    });

    // Remove hit objects
    bulletsRef.current = bulletsRef.current.filter(b => !b.hit);
    enemiesRef.current = enemiesRef.current.filter(e => !e.hit);

    // Enemy hits Player
    let isGameOver = false;
    enemiesRef.current.forEach(e => {
      if (
        playerXRef.current + 10 < e.x + ENEMY_WIDTH && // Tighten hitbox slightly
        playerXRef.current + PLAYER_WIDTH - 10 > e.x &&
        screenHeight - PLAYER_HEIGHT - 20 + 10 < e.y + ENEMY_HEIGHT &&
        screenHeight - 20 > e.y
      ) {
        isGameOver = true;
        createExplosion(playerXRef.current + PLAYER_WIDTH / 2, screenHeight - 20 - PLAYER_HEIGHT / 2, '#fff');
      }
    });

    if (isGameOver) {
      gameOver();
      // Sync state one last time
      setBullets([...bulletsRef.current]);
      setEnemies([...enemiesRef.current]);
      setParticles([...particlesRef.current]);
      setScore(scoreRef.current);
      return;
    }

    // Sync State for Render
    setStars([...starsRef.current]);
    setBullets([...bulletsRef.current]);
    setEnemies([...enemiesRef.current]);
    setParticles([...particlesRef.current]);
    setScore(scoreRef.current);

    requestRef.current = requestAnimationFrame(gameLoop);
  };

  const handleShoot = () => {
    if (gameState !== 'PLAYING') return;
    const newBullet = {
      id: Date.now(),
      x: playerXRef.current + PLAYER_WIDTH / 2 - BULLET_WIDTH / 2,
      y: screenHeight - PLAYER_HEIGHT - 20 - BULLET_HEIGHT,
    };
    bulletsRef.current.push(newBullet);
  };

  return (
    <TouchableWithoutFeedback onPress={gameState === 'PLAYING' ? handleShoot : startGame}>
      <View style={styles.container}>
        <StatusBar style="light" />

        {/* Starfield Background */}
        {stars.map(s => (
          <View
            key={s.id}
            style={{
              position: 'absolute',
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              backgroundColor: '#fff',
              opacity: s.opacity,
              borderRadius: s.size / 2,
            }}
          />
        ))}

        {gameState === 'START' && (
          <View style={styles.centerScreen}>
            <Text style={styles.titleText}>TILT FIRE</Text>
            <Text style={styles.subText}>Tap to Start</Text>
            <Text style={styles.instructionText}>Tilt to Move • Tap to Shoot</Text>
          </View>
        )}

        {gameState === 'GAMEOVER' && (
          <View style={styles.centerScreen}>
            <Text style={styles.gameOverText}>GAME OVER</Text>
            <Text style={styles.scoreText}>Score: {score}</Text>
            <Text style={styles.levelText}>Reached Level {level}</Text>
            <Text style={styles.subText}>Tap to Restart</Text>
          </View>
        )}

        {gameState === 'PLAYING' && (
          <>
            <View style={styles.hudContainer}>
              <Text style={styles.hudText}>SCORE: {score}</Text>
              <Text style={styles.hudText}>LEVEL: {level}</Text>
            </View>

            {bullets.map(b => (
              <View key={b.id} style={[styles.bullet, { left: b.x, top: b.y }]} />
            ))}

            {enemies.map(e => (
              <View
                key={e.id}
                style={[
                  styles.enemy,
                  e.type === 'elite' ? styles.eliteEnemy : null,
                  { left: e.x, top: e.y }
                ]}
              >
                {/* Enemy Design Detail */}
                <View style={styles.enemyCore} />
              </View>
            ))}

            {particles.map(p => (
              <View
                key={p.id}
                style={[
                  styles.particle,
                  {
                    left: p.x,
                    top: p.y,
                    opacity: p.life,
                    backgroundColor: p.color
                  }
                ]}
              />
            ))}

            {/* Player Ship */}
            <View style={[styles.playerContainer, { left: playerX }]}>
              <View style={styles.playerShip} />
              <View style={styles.engineGlow} />
            </View>
          </>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050510", // Deep Space Black
  },
  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    width: '100%',
  },
  titleText: {
    fontSize: 52,
    fontWeight: 'bold',
    color: '#00f3ff', // Cyan
    marginBottom: 20,
    fontFamily: 'Courier',
    textShadowColor: '#00f3ff',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  subText: {
    fontSize: 24,
    color: '#fff',
    fontFamily: 'Courier',
    marginBottom: 10,
  },
  instructionText: {
    fontSize: 16,
    color: '#aaa',
    fontFamily: 'Courier',
    marginTop: 20,
  },
  gameOverText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ff0055', // Neon Red
    marginBottom: 10,
    fontFamily: 'Courier',
    textShadowColor: '#ff0055',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  scoreText: {
    fontSize: 32,
    color: '#fff',
    marginBottom: 5,
    fontFamily: 'Courier',
  },
  levelText: {
    fontSize: 24,
    color: '#00f3ff',
    marginBottom: 20,
    fontFamily: 'Courier',
  },
  hudContainer: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 5,
  },
  hudText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'Courier',
  },
  playerContainer: {
    position: "absolute",
    bottom: 20,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerShip: {
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: PLAYER_WIDTH / 2,
    borderRightWidth: PLAYER_WIDTH / 2,
    borderBottomWidth: PLAYER_HEIGHT,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "#00f3ff", // Cyan Ship
  },
  engineGlow: {
    position: 'absolute',
    bottom: -10,
    width: 10,
    height: 10,
    backgroundColor: '#00f3ff',
    borderRadius: 5,
    shadowColor: '#00f3ff',
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  bullet: {
    position: "absolute",
    width: BULLET_WIDTH,
    height: BULLET_HEIGHT,
    backgroundColor: "#ff0055", // Neon Red
    borderRadius: 5,
    shadowColor: '#ff0055',
    shadowOpacity: 0.8,
    shadowRadius: 5,
  },
  enemy: {
    position: "absolute",
    width: ENEMY_WIDTH,
    height: ENEMY_HEIGHT,
    backgroundColor: "#2a2a4a",
    borderWidth: 2,
    borderColor: "#ff0055",
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '45deg' }], // Diamond shape
  },
  eliteEnemy: {
    borderColor: "#ffd700", // Gold
    backgroundColor: "#4a4a2a",
  },
  enemyCore: {
    width: 10,
    height: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
  },
  particle: {
    position: "absolute",
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});