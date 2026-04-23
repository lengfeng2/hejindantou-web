export type GameState = 'menu' | 'playing' | 'shop' | 'gameover' | 'victory'

export type Direction = 'left' | 'right' | 'up' | 'down'

export type WeaponType = 'pistol' | 'machinegun' | 'shotgun' | 'rocket'

export type EnemyType = 'soldier' | 'tank' | 'helicopter' | 'boss'

export type AllyType = 'soldier' | 'heavy' | 'sniper'

export interface Position {
  x: number
  y: number
}

export interface Velocity {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Entity extends Position, Velocity, Size {
  id: string
  health: number
  maxHealth: number
  active: boolean
  facing: Direction
}

export interface Player extends Entity {
  isJumping: boolean
  isGrounded: boolean
  weapon: WeaponType
  score: number
  coins: number
  isInvincible: boolean
  invincibleTime: number
  fireRate: number
  lastShot: number
}

export interface Weapon {
  type: WeaponType
  name: string
  damage: number
  fireRate: number
  bulletSpeed: number
  bulletSize: number
  ammo: number
  maxAmmo: number
  cost: number
  unlocked: boolean
}

export interface Enemy extends Entity {
  type: EnemyType
  damage: number
  points: number
  coins: number
  aiState: 'patrol' | 'chase' | 'attack'
  targetX: number
  attackCooldown: number
  lastAttack: number
}

export interface Ally extends Entity {
  type: AllyType
  damage: number
  fireRate: number
  lastShot: number
  target: Entity | null
}

export interface Bullet extends Position, Velocity, Size {
  id: string
  damage: number
  active: boolean
  isPlayerBullet: boolean
  ownerId: string
}

export interface Coin extends Position {
  id: string
  value: number
  active: boolean
}

export interface Stronghold extends Position, Size {
  id: string
  health: number
  maxHealth: number
  destroyed: boolean
  isEnemy: boolean
}

export interface Level {
  id: number
  name: string
  width: number
  groundY: number
  enemies: EnemySpawn[]
  strongholds: Stronghold[]
  background: string
  completed: boolean
}

export interface EnemySpawn {
  type: EnemyType
  x: number
  y: number
  delay: number
  spawned: boolean
}

export interface Upgrade {
  id: string
  name: string
  description: string
  cost: number
  maxLevel: number
  currentLevel: number
  effect: (player: Player) => void
}

export interface ShopItem {
  id: string
  name: string
  description: string
  type: 'weapon' | 'upgrade' | 'ally'
  cost: number
  owned: boolean
  level: number
  maxLevel: number
}
