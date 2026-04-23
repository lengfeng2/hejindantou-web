import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameState, Player, Enemy, Ally, Bullet, Coin, Stronghold, Level, Weapon } from '@/types'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>('menu')
  const currentLevel = ref(0)
  const totalScore = ref(0)
  const totalCoins = ref(0)

  const player = ref<Player>({
    id: 'player-1',
    x: 100,
    y: 0,
    width: 40,
    height: 60,
    vx: 0,
    vy: 0,
    health: 100,
    maxHealth: 100,
    active: true,
    facing: 'right',
    isJumping: false,
    isGrounded: true,
    weapon: 'pistol',
    score: 0,
    coins: 0,
    isInvincible: false,
    invincibleTime: 0,
    fireRate: 500,
    lastShot: 0
  })

  const weapons = ref<Record<string, Weapon>>({
    pistol: {
      type: 'pistol',
      name: '手枪',
      damage: 10,
      fireRate: 500,
      bulletSpeed: 12,
      bulletSize: 6,
      ammo: Infinity,
      maxAmmo: Infinity,
      cost: 0,
      unlocked: true
    },
    machinegun: {
      type: 'machinegun',
      name: '机枪',
      damage: 8,
      fireRate: 150,
      bulletSpeed: 15,
      bulletSize: 5,
      ammo: 200,
      maxAmmo: 200,
      cost: 500,
      unlocked: false
    },
    shotgun: {
      type: 'shotgun',
      name: '霰弹枪',
      damage: 25,
      fireRate: 800,
      bulletSpeed: 10,
      bulletSize: 8,
      ammo: 50,
      maxAmmo: 50,
      cost: 800,
      unlocked: false
    },
    rocket: {
      type: 'rocket',
      name: '火箭筒',
      damage: 80,
      fireRate: 2000,
      bulletSpeed: 8,
      bulletSize: 15,
      ammo: 20,
      maxAmmo: 20,
      cost: 1500,
      unlocked: false
    }
  })

  const enemies = ref<Enemy[]>([])
  const allies = ref<Ally[]>([])
  const bullets = ref<Bullet[]>([])
  const coins = ref<Coin[]>([])
  const strongholds = ref<Stronghold[]>([])
  const explosions = ref<{ id: string; x: number; y: number; frame: number }[]>([])

  const levels = ref<Level[]>([
    {
      id: 1,
      name: '军营外围',
      width: 3000,
      groundY: 500,
      enemies: [
        { type: 'soldier', x: 600, y: 0, delay: 0, spawned: false },
        { type: 'soldier', x: 900, y: 0, delay: 2000, spawned: false },
        { type: 'soldier', x: 1200, y: 0, delay: 4000, spawned: false },
        { type: 'tank', x: 1800, y: 0, delay: 8000, spawned: false },
        { type: 'soldier', x: 2200, y: 0, delay: 10000, spawned: false },
        { type: 'soldier', x: 2400, y: 0, delay: 11000, spawned: false }
      ],
      strongholds: [
        { id: 'stronghold-1', x: 2800, y: 400, width: 100, height: 100, health: 500, maxHealth: 500, destroyed: false, isEnemy: true }
      ],
      background: '#1a1a2e',
      completed: false
    },
    {
      id: 2,
      name: '敌方基地',
      width: 4000,
      groundY: 500,
      enemies: [
        { type: 'soldier', x: 500, y: 0, delay: 0, spawned: false },
        { type: 'soldier', x: 700, y: 0, delay: 1000, spawned: false },
        { type: 'tank', x: 1000, y: 0, delay: 3000, spawned: false },
        { type: 'helicopter', x: 1500, y: 200, delay: 5000, spawned: false },
        { type: 'soldier', x: 2000, y: 0, delay: 7000, spawned: false },
        { type: 'soldier', x: 2200, y: 0, delay: 7500, spawned: false },
        { type: 'tank', x: 2500, y: 0, delay: 10000, spawned: false },
        { type: 'helicopter', x: 3000, y: 150, delay: 12000, spawned: false },
        { type: 'boss', x: 3600, y: 0, delay: 15000, spawned: false }
      ],
      strongholds: [
        { id: 'stronghold-2', x: 3800, y: 350, width: 150, height: 150, health: 1000, maxHealth: 1000, destroyed: false, isEnemy: true }
      ],
      background: '#0f0f1a',
      completed: false
    }
  ])

  const currentLevelData = computed(() => levels.value[currentLevel.value])

  const isPaused = ref(false)
  const gameTime = ref(0)
  const cameraX = ref(0)

  const playerHealthPercent = computed(() => (player.value.health / player.value.maxHealth) * 100)
  const currentWeapon = computed(() => weapons.value[player.value.weapon])

  function setGameState(state: GameState) {
    gameState.value = state
  }

  function startGame() {
    resetGame()
    gameState.value = 'playing'
  }

  function resetGame() {
    player.value = {
      id: 'player-1',
      x: 100,
      y: 0,
      width: 40,
      height: 60,
      vx: 0,
      vy: 0,
      health: 100,
      maxHealth: 100,
      active: true,
      facing: 'right',
      isJumping: false,
      isGrounded: true,
      weapon: 'pistol',
      score: 0,
      coins: totalCoins.value,
      isInvincible: false,
      invincibleTime: 0,
      fireRate: 500,
      lastShot: Date.now()
    }

    enemies.value = []
    allies.value = []
    bullets.value = []
    coins.value = []
    explosions.value = []
    gameTime.value = 0
    cameraX.value = 0
    currentLevel.value = 0

    levels.value.forEach(level => {
      level.enemies.forEach(enemy => enemy.spawned = false)
      level.strongholds.forEach(stronghold => {
        stronghold.health = stronghold.maxHealth
        stronghold.destroyed = false
      })
      level.completed = false
    })

    strongholds.value = [...levels.value[0].strongholds.map(s => ({ ...s }))]
  }

  function switchWeapon(weaponType: string) {
    if (weapons.value[weaponType]?.unlocked) {
      player.value.weapon = weaponType as any
      player.value.fireRate = weapons.value[weaponType].fireRate
    }
  }

  function unlockWeapon(weaponType: string) {
    if (weapons.value[weaponType]) {
      weapons.value[weaponType].unlocked = true
    }
  }

  function addCoins(amount: number) {
    player.value.coins += amount
    totalCoins.value += amount
  }

  function addScore(amount: number) {
    player.value.score += amount
    totalScore.value += amount
  }

  function damagePlayer(amount: number) {
    if (!player.value.isInvincible) {
      player.value.health -= amount
      if (player.value.health <= 0) {
        player.value.health = 0
        player.value.active = false
        gameState.value = 'gameover'
      }
    }
  }

  function nextLevel() {
    if (currentLevel.value < levels.value.length - 1) {
      currentLevel.value++
      player.value.x = 100
      player.value.y = 0
      cameraX.value = 0
      enemies.value = []
      bullets.value = []
      coins.value = []
      explosions.value = []
      strongholds.value = [...levels.value[currentLevel.value].strongholds.map(s => ({ ...s }))]
    } else {
      gameState.value = 'victory'
    }
  }

  return {
    gameState,
    currentLevel,
    totalScore,
    totalCoins,
    player,
    weapons,
    enemies,
    allies,
    bullets,
    coins,
    strongholds,
    explosions,
    levels,
    currentLevelData,
    isPaused,
    gameTime,
    cameraX,
    playerHealthPercent,
    currentWeapon,
    setGameState,
    startGame,
    resetGame,
    switchWeapon,
    unlockWeapon,
    addCoins,
    addScore,
    damagePlayer,
    nextLevel
  }
})
