import type { Player, Enemy, Ally, Bullet, Coin, Stronghold, Level, EnemySpawn } from '@/types'
import { checkCollision, getDistance } from './collision'

export const GRAVITY = 0.6
export const GROUND_Y = 500
export const PLAYER_SPEED = 5
export const JUMP_FORCE = -14
export const CANVAS_WIDTH = 1200
export const CANVAS_HEIGHT = 600

let bulletIdCounter = 0
let coinIdCounter = 0
let explosionIdCounter = 0

export function createBullet(
  x: number,
  y: number,
  direction: number,
  damage: number,
  speed: number,
  size: number,
  isPlayerBullet: boolean,
  ownerId: string
): Bullet {
  return {
    id: `bullet-${bulletIdCounter++}`,
    x,
    y,
    vx: direction * speed,
    vy: 0,
    width: size,
    height: size,
    damage,
    active: true,
    isPlayerBullet,
    ownerId
  }
}

export function createCoin(x: number, y: number, value: number): Coin {
  return {
    id: `coin-${coinIdCounter++}`,
    x,
    y,
    value,
    active: true
  }
}

export function createExplosion(x: number, y: number): { id: string; x: number; y: number; frame: number } {
  return {
    id: `explosion-${explosionIdCounter++}`,
    x,
    y,
    frame: 0
  }
}

export function updatePlayer(
  player: Player,
  keys: Record<string, boolean>,
  currentTime: number,
  currentWeapon: { damage: number; bulletSpeed: number; bulletSize: number },
  addBullet: (bullet: Bullet) => void,
  levelWidth: number
) {
  player.vx = 0

  if (keys['a'] || keys['arrowleft']) {
    player.vx = -PLAYER_SPEED
    player.facing = 'left'
  }
  if (keys['d'] || keys['arrowright']) {
    player.vx = PLAYER_SPEED
    player.facing = 'right'
  }

  if ((keys['w'] || keys['arrowup'] || keys[' ']) && player.isGrounded) {
    player.vy = JUMP_FORCE
    player.isJumping = true
    player.isGrounded = false
  }

  player.vy += GRAVITY

  player.x += player.vx
  player.y += player.vy

  if (player.y + player.height >= GROUND_Y) {
    player.y = GROUND_Y - player.height
    player.vy = 0
    player.isGrounded = true
    player.isJumping = false
  }

  if (player.x < 0) player.x = 0
  if (player.x + player.width > levelWidth) player.x = levelWidth - player.width

  if ((keys['j'] || keys['control']) && currentTime - player.lastShot >= player.fireRate) {
    const direction = player.facing === 'right' ? 1 : -1
    const bulletX = player.facing === 'right' ? player.x + player.width : player.x - currentWeapon.bulletSize
    const bulletY = player.y + player.height / 2 - currentWeapon.bulletSize / 2

    const bullet = createBullet(
      bulletX,
      bulletY,
      direction,
      currentWeapon.damage,
      currentWeapon.bulletSpeed,
      currentWeapon.bulletSize,
      true,
      player.id
    )
    addBullet(bullet)
    player.lastShot = currentTime
  }

  if (player.isInvincible) {
    player.invincibleTime -= 16
    if (player.invincibleTime <= 0) {
      player.isInvincible = false
    }
  }
}

export function updateEnemy(
  enemy: Enemy,
  player: Player,
  currentTime: number,
  addBullet: (bullet: Bullet) => void
) {
  if (!enemy.active) return

  const distanceToPlayer = getDistance(enemy, player)

  if (distanceToPlayer < 400) {
    enemy.aiState = 'chase'
  } else {
    enemy.aiState = 'patrol'
  }

  if (enemy.aiState === 'chase') {
    const direction = player.x > enemy.x ? 1 : -1
    enemy.vx = direction * getEnemySpeed(enemy.type)
    enemy.facing = direction > 0 ? 'right' : 'left'

    if (distanceToPlayer < 300 && currentTime - enemy.lastAttack >= enemy.attackCooldown) {
      enemy.aiState = 'attack'
      const bullet = createBullet(
        enemy.x + enemy.width / 2,
        enemy.y + enemy.height / 2,
        direction,
        enemy.damage,
        8,
        8,
        false,
        enemy.id
      )
      addBullet(bullet)
      enemy.lastAttack = currentTime
    }
  } else {
    if (Math.random() < 0.02) {
      enemy.vx = (Math.random() - 0.5) * 2
      enemy.facing = enemy.vx >= 0 ? 'right' : 'left'
    }
  }

  enemy.vy += GRAVITY
  enemy.x += enemy.vx
  enemy.y += enemy.vy

  if (enemy.y + enemy.height >= GROUND_Y) {
    enemy.y = GROUND_Y - enemy.height
    enemy.vy = 0
  }

  if (enemy.x < 0 || enemy.x > 4000) {
    enemy.active = false
  }
}

function getEnemySpeed(type: string): number {
  switch (type) {
    case 'soldier': return 2
    case 'tank': return 1
    case 'helicopter': return 3
    case 'boss': return 1.5
    default: return 2
  }
}

export function updateAlly(
  ally: Ally,
  player: Player,
  enemies: Enemy[],
  currentTime: number,
  addBullet: (bullet: Bullet) => void
) {
  if (!ally.active) return

  const distanceToPlayer = getDistance(ally, player)

  if (distanceToPlayer > 100) {
    const direction = player.x > ally.x ? 1 : -1
    ally.vx = direction * 3
    ally.facing = direction > 0 ? 'right' : 'left'
  } else {
    ally.vx = 0
  }

  ally.vy += GRAVITY
  ally.x += ally.vx
  ally.y += ally.vy

  if (ally.y + ally.height >= GROUND_Y) {
    ally.y = GROUND_Y - ally.height
    ally.vy = 0
  }

  let nearestEnemy: Enemy | null = null
  let nearestDistance = Infinity

  for (const enemy of enemies) {
    if (enemy.active) {
      const distance = getDistance(ally, enemy)
      if (distance < nearestDistance && distance < 400) {
        nearestDistance = distance
        nearestEnemy = enemy
      }
    }
  }

  if (nearestEnemy && currentTime - ally.lastShot >= ally.fireRate) {
    const direction = nearestEnemy.x > ally.x ? 1 : -1
    ally.facing = direction > 0 ? 'right' : 'left'

    const bullet = createBullet(
      ally.x + ally.width / 2,
      ally.y + ally.height / 2,
      direction,
      ally.damage,
      10,
      6,
      true,
      ally.id
    )
    addBullet(bullet)
    ally.lastShot = currentTime
  }
}

export function updateBullet(bullet: Bullet, levelWidth: number) {
  if (!bullet.active) return

  bullet.x += bullet.vx
  bullet.y += bullet.vy

  if (bullet.x < 0 || bullet.x > levelWidth || bullet.y < 0 || bullet.y > CANVAS_HEIGHT) {
    bullet.active = false
  }
}

export function spawnEnemy(spawn: EnemySpawn, gameTime: number, spawnedEnemies: Enemy[]): Enemy | null {
  if (spawn.spawned || gameTime < spawn.delay) return null

  spawn.spawned = true

  const enemyConfig = getEnemyConfig(spawn.type)
  
  const enemy: Enemy = {
    id: `enemy-${Date.now()}-${Math.random()}`,
    x: spawn.x,
    y: GROUND_Y - enemyConfig.height,
    width: enemyConfig.width,
    height: enemyConfig.height,
    vx: 0,
    vy: 0,
    health: enemyConfig.health,
    maxHealth: enemyConfig.health,
    active: true,
    facing: 'left',
    type: spawn.type,
    damage: enemyConfig.damage,
    points: enemyConfig.points,
    coins: enemyConfig.coins,
    aiState: 'patrol',
    targetX: spawn.x,
    attackCooldown: enemyConfig.attackCooldown,
    lastAttack: 0
  }

  spawnedEnemies.push(enemy)
  return enemy
}

function getEnemyConfig(type: string) {
  const configs: Record<string, { width: number; height: number; health: number; damage: number; points: number; coins: number; attackCooldown: number }> = {
    soldier: {
      width: 35,
      height: 55,
      health: 30,
      damage: 10,
      points: 100,
      coins: 10,
      attackCooldown: 1500
    },
    tank: {
      width: 80,
      height: 60,
      health: 150,
      damage: 25,
      points: 500,
      coins: 50,
      attackCooldown: 2500
    },
    helicopter: {
      width: 70,
      height: 40,
      health: 80,
      damage: 15,
      points: 300,
      coins: 30,
      attackCooldown: 2000
    },
    boss: {
      width: 100,
      height: 100,
      health: 500,
      damage: 30,
      points: 2000,
      coins: 200,
      attackCooldown: 1000
    }
  }
  return configs[type] || configs.soldier
}
