<template>
  <div class="game-screen">
    <canvas
      ref="canvasRef"
      :width="canvasWidth"
      :height="canvasHeight"
      @click="handleCanvasClick"
    ></canvas>

    <div class="game-hud">
      <div class="hud-left">
        <div class="hud-item">
          <span class="hud-label">生命值</span>
          <div class="health-bar">
            <div class="health-fill" :style="{ width: playerHealthPercent + '%' }"></div>
          </div>
          <span class="health-text">{{ player.health }} / {{ player.maxHealth }}</span>
        </div>
        <div class="hud-item">
          <span class="hud-label">武器</span>
          <span class="weapon-name">{{ currentWeapon?.name }}</span>
        </div>
      </div>

      <div class="hud-center">
        <div class="hud-item">
          <span class="hud-label">关卡</span>
          <span class="level-name">{{ currentLevelData?.name }}</span>
        </div>
      </div>

      <div class="hud-right">
        <div class="hud-item coin-display">
          <div class="coin-icon"></div>
          <span class="coin-count">{{ player.coins }}</span>
        </div>
        <div class="hud-item">
          <span class="hud-label">分数</span>
          <span class="score-count">{{ player.score }}</span>
        </div>
      </div>
    </div>

    <div class="weapon-selector">
      <div
        v-for="(weapon, key) in weapons"
        :key="key"
        class="weapon-slot"
        :class="{ active: player.weapon === key, unlocked: weapon.unlocked }"
        @click="switchWeapon(key)"
      >
        <span class="weapon-key">{{ getWeaponKey(key) }}</span>
        <span class="weapon-icon">{{ getWeaponIcon(key) }}</span>
        <span class="weapon-name-small">{{ weapon.name }}</span>
      </div>
    </div>

    <div class="shop-button" @click="openShop">
      <span class="shop-icon">🏪</span>
      <span>商店 (P)</span>
    </div>

    <div class="pause-overlay" v-if="isPaused">
      <div class="pause-panel game-panel">
        <h2 class="pause-title">游戏暂停</h2>
        <div class="pause-buttons">
          <button class="game-button primary" @click="resumeGame">继续游戏</button>
          <button class="game-button secondary" @click="backToMenu">返回主菜单</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { useKeyboard, defaultControls, isKeyDown, isKeyPressed, initKeyboardListeners } from '@/utils/keyboard'
import {
  updatePlayer,
  updateEnemy,
  updateAlly,
  updateBullet,
  spawnEnemy,
  createCoin,
  createExplosion,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GROUND_Y
} from '@/utils/gameEngine'
import { checkCollision, getDistance } from '@/utils/collision'

const gameStore = useGameStore()
useKeyboard()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const canvasWidth = CANVAS_WIDTH
const canvasHeight = CANVAS_HEIGHT
const isPaused = ref(false)
let animationId: number | null = null
let lastTime = 0
let ctx: CanvasRenderingContext2D | null = null

const player = computed(() => gameStore.player)
const enemies = computed(() => gameStore.enemies)
const allies = computed(() => gameStore.allies)
const bullets = computed(() => gameStore.bullets)
const coins = computed(() => gameStore.coins)
const strongholds = computed(() => gameStore.strongholds)
const explosions = computed(() => gameStore.explosions)
const weapons = computed(() => gameStore.weapons)
const currentWeapon = computed(() => gameStore.currentWeapon)
const currentLevelData = computed(() => gameStore.currentLevelData)
const playerHealthPercent = computed(() => gameStore.playerHealthPercent)
const cameraX = computed(() => gameStore.cameraX)
const gameTime = computed(() => gameStore.gameTime)

function switchWeapon(weaponType: string) {
  gameStore.switchWeapon(weaponType)
}

function getWeaponKey(key: string): string {
  const keyMap: Record<string, string> = {
    pistol: '1',
    machinegun: '2',
    shotgun: '3',
    rocket: '4'
  }
  return keyMap[key] || '?'
}

function getWeaponIcon(key: string): string {
  const iconMap: Record<string, string> = {
    pistol: '🔫',
    machinegun: '💥',
    shotgun: '🔥',
    rocket: '🚀'
  }
  return iconMap[key] || '?'
}

function openShop() {
  isPaused.value = true
  gameStore.setGameState('shop')
}

function resumeGame() {
  isPaused.value = false
}

function backToMenu() {
  stopGameLoop()
  gameStore.setGameState('menu')
}

function handleCanvasClick() {
  if (canvasRef.value) {
    canvasRef.value.focus()
  }
}

function gameLoop(currentTime: number) {
  if (isPaused.value) {
    animationId = requestAnimationFrame(gameLoop)
    return
  }

  const deltaTime = currentTime - lastTime
  lastTime = currentTime

  gameStore.gameTime += deltaTime

  updateGame()
  render()

  animationId = requestAnimationFrame(gameLoop)
}

function updateGame() {
  const currentTime = Date.now()
  const levelWidth = currentLevelData.value?.width || 3000

  if (isKeyPressed('escape')) {
    isPaused.value = !isPaused.value
  }

  if (isKeyPressed('p')) {
    isPaused.value = true
    gameStore.setGameState('shop')
  }

  if (isKeyPressed('1')) switchWeapon('pistol')
  if (isKeyPressed('2')) switchWeapon('machinegun')
  if (isKeyPressed('3')) switchWeapon('shotgun')
  if (isKeyPressed('4')) switchWeapon('rocket')

  const currentKeys: Record<string, boolean> = {
    'a': isKeyDown('a'),
    'arrowleft': isKeyDown('arrowleft'),
    'd': isKeyDown('d'),
    'arrowright': isKeyDown('arrowright'),
    'w': isKeyDown('w'),
    'arrowup': isKeyDown('arrowup'),
    ' ': isKeyDown(' '),
    'j': isKeyDown('j'),
    'control': isKeyDown('control')
  }

  updatePlayer(
    player.value,
    currentKeys,
    currentTime,
    currentWeapon.value,
    (bullet) => {
      gameStore.bullets.push(bullet)
    },
    levelWidth
  )

  const targetCameraX = Math.max(0, Math.min(player.value.x - canvasWidth / 3, levelWidth - canvasWidth))
  gameStore.cameraX += (targetCameraX - gameStore.cameraX) * 0.1

  if (currentLevelData.value) {
    currentLevelData.value.enemies.forEach(spawn => {
      const enemy = spawnEnemy(spawn, gameStore.gameTime, gameStore.enemies)
      if (enemy) {
        gameStore.enemies.push(enemy)
      }
    })
  }

  enemies.value.forEach(enemy => {
    updateEnemy(enemy, player.value, currentTime, (bullet) => {
      gameStore.bullets.push(bullet)
    })
  })

  allies.value.forEach(ally => {
    updateAlly(ally, player.value, enemies.value, currentTime, (bullet) => {
      gameStore.bullets.push(bullet)
    })
  })

  bullets.value.forEach(bullet => {
    updateBullet(bullet, levelWidth)
  })

  checkCollisions()

  gameStore.enemies = gameStore.enemies.filter(e => e.active)
  gameStore.bullets = gameStore.bullets.filter(b => b.active)
  gameStore.coins = gameStore.coins.filter(c => c.active)
  gameStore.allies = gameStore.allies.filter(a => a.active)
  gameStore.explosions = gameStore.explosions.filter(e => e.frame < 10)

  explosions.value.forEach(exp => exp.frame++)

  checkLevelComplete()
}

function checkCollisions() {
  bullets.value.forEach(bullet => {
    if (!bullet.active) return

    if (bullet.isPlayerBullet) {
      enemies.value.forEach(enemy => {
        if (enemy.active && checkCollision(bullet, enemy)) {
          enemy.health -= bullet.damage
          bullet.active = false

          if (enemy.health <= 0) {
            enemy.active = false
            gameStore.addScore(enemy.points)
            
            const coin = createCoin(enemy.x + enemy.width / 2, enemy.y, enemy.coins)
            gameStore.coins.push(coin)

            const explosion = createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2)
            gameStore.explosions.push(explosion)
          }
        }
      })

      strongholds.value.forEach(stronghold => {
        if (!stronghold.destroyed && stronghold.isEnemy && checkCollision(bullet, stronghold)) {
          stronghold.health -= bullet.damage
          bullet.active = false

          if (stronghold.health <= 0) {
            stronghold.destroyed = true
            const explosion = createExplosion(
              stronghold.x + stronghold.width / 2,
              stronghold.y + stronghold.height / 2
            )
            gameStore.explosions.push(explosion)
          }
        }
      })
    } else {
      if (checkCollision(bullet, player.value)) {
        gameStore.damagePlayer(bullet.damage)
        bullet.active = false
      }

      allies.value.forEach(ally => {
        if (ally.active && checkCollision(bullet, ally)) {
          ally.health -= bullet.damage
          bullet.active = false

          if (ally.health <= 0) {
            ally.active = false
            const explosion = createExplosion(ally.x + ally.width / 2, ally.y + ally.height / 2)
            gameStore.explosions.push(explosion)
          }
        }
      })
    }
  })

  coins.value.forEach(coin => {
    if (coin.active && getDistance(coin, player.value) < 50) {
      coin.active = false
      gameStore.addCoins(coin.value)
    }
  })

  enemies.value.forEach(enemy => {
    if (enemy.active && checkCollision(enemy, player.value)) {
      gameStore.damagePlayer(5)
    }
  })
}

function checkLevelComplete() {
  const allStrongholdsDestroyed = strongholds.value.every(s => s.destroyed)
  const allEnemiesDefeated = enemies.value.length === 0

  if (allStrongholdsDestroyed && allEnemiesDefeated) {
    if (currentLevelData.value) {
      currentLevelData.value.completed = true
    }
    gameStore.nextLevel()
  }
}

function render() {
  if (!ctx || !canvasRef.value) return

  ctx.fillStyle = '#1a1a2e'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  renderBackground()
  renderGround()
  renderStrongholds()
  renderCoins()
  renderEnemies()
  renderAllies()
  renderPlayer()
  renderBullets()
  renderExplosions()
}

function renderBackground() {
  if (!ctx) return

  ctx.fillStyle = '#16213e'
  const offset = cameraX.value * 0.3
  
  for (let i = 0; i < 10; i++) {
    const x = (i * 300 - offset) % (canvasWidth + 300) - 150
    ctx.beginPath()
    ctx.moveTo(x, GROUND_Y)
    ctx.lineTo(x + 150, GROUND_Y - 150)
    ctx.lineTo(x + 300, GROUND_Y)
    ctx.closePath()
    ctx.fillStyle = '#0f3460'
    ctx.fill()
  }

  const midOffset = cameraX.value * 0.6
  for (let i = 0; i < 8; i++) {
    const x = (i * 400 - midOffset) % (canvasWidth + 400) - 200
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(x, GROUND_Y - 100, 80, 100)
    ctx.fillRect(x + 100, GROUND_Y - 80, 60, 80)
  }
}

function renderGround() {
  if (!ctx) return

  ctx.fillStyle = '#3d3d3d'
  ctx.fillRect(0, GROUND_Y, canvasWidth, canvasHeight - GROUND_Y)

  ctx.fillStyle = '#2d5016'
  ctx.fillRect(0, GROUND_Y - 5, canvasWidth, 10)

  ctx.strokeStyle = '#555'
  ctx.lineWidth = 1
  for (let i = 0; i < canvasWidth; i += 50) {
    const x = i - (cameraX.value % 50)
    ctx.beginPath()
    ctx.moveTo(x, GROUND_Y + 20)
    ctx.lineTo(x + 30, GROUND_Y + 20)
    ctx.stroke()
  }
}

function renderStrongholds() {
  if (!ctx) return

  strongholds.value.forEach(stronghold => {
    if (stronghold.destroyed) return

    const x = stronghold.x - cameraX.value
    const y = stronghold.y

    ctx.fillStyle = stronghold.isEnemy ? '#8b0000' : '#006400'
    ctx.fillRect(x, y, stronghold.width, stronghold.height)

    ctx.fillStyle = '#654321'
    ctx.fillRect(x - 10, y, 10, stronghold.height)
    ctx.fillRect(x + stronghold.width, y, 10, stronghold.height)

    ctx.fillStyle = '#333'
    ctx.fillRect(x, y - 25, stronghold.width, 20)

    const healthPercent = stronghold.health / stronghold.maxHealth
    ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000'
    ctx.fillRect(x + 2, y - 23, (stronghold.width - 4) * healthPercent, 16)

    ctx.fillStyle = '#fff'
    ctx.font = 'bold 12px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(
      `据点: ${Math.round(stronghold.health)}/${stronghold.maxHealth}`,
      x + stronghold.width / 2,
      y - 10
    )
  })
}

function renderPlayer() {
  if (!ctx) return

  const x = player.value.x - cameraX.value
  const y = player.value.y

  if (player.value.isInvincible && Math.floor(Date.now() / 100) % 2 === 0) {
    return
  }

  ctx.save()
  
  if (player.value.facing === 'left') {
    ctx.translate(x + player.value.width, y)
    ctx.scale(-1, 1)
  } else {
    ctx.translate(x, y)
  }

  ctx.fillStyle = '#4a7c59'
  ctx.fillRect(5, 15, 30, 35)

  ctx.fillStyle = '#d4a574'
  ctx.beginPath()
  ctx.arc(20, 10, 12, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#2d5016'
  ctx.fillRect(8, 0, 24, 8)

  ctx.fillStyle = '#3d3d3d'
  ctx.fillRect(8, 50, 10, 10)
  ctx.fillRect(22, 50, 10, 10)

  ctx.fillStyle = '#555'
  ctx.fillRect(30, 25, 20, 8)

  ctx.restore()
}

function renderEnemies() {
  if (!ctx) return

  enemies.value.forEach(enemy => {
    if (!enemy.active) return

    const x = enemy.x - cameraX.value
    const y = enemy.y

    ctx.save()
    
    if (enemy.facing === 'right') {
      ctx.translate(x + enemy.width, y)
      ctx.scale(-1, 1)
    } else {
      ctx.translate(x, y)
    }

    switch (enemy.type) {
      case 'soldier':
        ctx.fillStyle = '#8b0000'
        ctx.fillRect(5, 10, 25, 35)
        
        ctx.fillStyle = '#d4a574'
        ctx.beginPath()
        ctx.arc(17, 8, 10, 0, Math.PI * 2)
        ctx.fill()
        
        ctx.fillStyle = '#654321'
        ctx.fillRect(7, 0, 20, 6)
        
        ctx.fillStyle = '#3d3d3d'
        ctx.fillRect(7, 45, 8, 10)
        ctx.fillRect(20, 45, 8, 10)
        
        ctx.fillStyle = '#555'
        ctx.fillRect(25, 18, 15, 6)
        break

      case 'tank':
        ctx.fillStyle = '#4a4a4a'
        ctx.fillRect(10, 20, 60, 35)
        
        ctx.fillStyle = '#333'
        ctx.fillRect(5, 45, 70, 15)
        
        ctx.fillStyle = '#222'
        for (let i = 0; i < 7; i++) {
          ctx.beginPath()
          ctx.arc(10 + i * 10, 52, 5, 0, Math.PI * 2)
          ctx.fill()
        }
        
        ctx.fillStyle = '#555'
        ctx.fillRect(25, 5, 30, 20)
        
        ctx.fillStyle = '#444'
        ctx.fillRect(50, 10, 35, 10)
        break

      case 'helicopter':
        ctx.fillStyle = '#4a7c59'
        ctx.fillRect(10, 10, 50, 25)
        
        ctx.fillStyle = '#3d3d3d'
        ctx.fillRect(55, 15, 15, 15)
        
        ctx.fillStyle = '#666'
        const rotorAngle = (Date.now() / 50) % (Math.PI * 2)
        ctx.save()
        ctx.translate(35, 8)
        ctx.rotate(rotorAngle)
        ctx.fillRect(-30, -2, 60, 4)
        ctx.restore()
        
        ctx.fillStyle = '#555'
        ctx.fillRect(5, 20, 10, 8)
        break

      case 'boss':
        ctx.fillStyle = '#8b0000'
        ctx.fillRect(10, 30, 80, 60)
        
        ctx.fillStyle = '#660000'
        ctx.fillRect(5, 75, 90, 25)
        
        ctx.fillStyle = '#444'
        for (let i = 0; i < 9; i++) {
          ctx.beginPath()
          ctx.arc(10 + i * 10, 87, 6, 0, Math.PI * 2)
          ctx.fill()
        }
        
        ctx.fillStyle = '#555'
        ctx.fillRect(30, 10, 40, 25)
        
        ctx.fillStyle = '#ff0000'
        ctx.beginPath()
        ctx.arc(40, 18, 5, 0, Math.PI * 2)
        ctx.arc(60, 18, 5, 0, Math.PI * 2)
        ctx.fill()
        
        ctx.fillStyle = '#444'
        ctx.fillRect(80, 35, 40, 15)
        ctx.fillRect(80, 60, 40, 15)
        break
    }

    ctx.restore()

    const healthPercent = enemy.health / enemy.maxHealth
    ctx.fillStyle = '#333'
    ctx.fillRect(x, y - 15, enemy.width, 8)
    ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000'
    ctx.fillRect(x + 1, y - 14, (enemy.width - 2) * healthPercent, 6)
  })
}

function renderAllies() {
  if (!ctx) return

  allies.value.forEach(ally => {
    if (!ally.active) return

    const x = ally.x - cameraX.value
    const y = ally.y

    ctx.save()
    
    if (ally.facing === 'left') {
      ctx.translate(x + ally.width, y)
      ctx.scale(-1, 1)
    } else {
      ctx.translate(x, y)
    }

    ctx.fillStyle = '#006400'
    ctx.fillRect(5, 10, 25, 35)
    
    ctx.fillStyle = '#d4a574'
    ctx.beginPath()
    ctx.arc(17, 8, 10, 0, Math.PI * 2)
    ctx.fill()
    
    ctx.fillStyle = '#2d5016'
    ctx.fillRect(7, 0, 20, 6)
    
    ctx.fillStyle = '#3d3d3d'
    ctx.fillRect(7, 45, 8, 10)
    ctx.fillRect(20, 45, 8, 10)
    
    ctx.fillStyle = '#555'
    ctx.fillRect(25, 18, 15, 6)

    ctx.restore()

    const healthPercent = ally.health / ally.maxHealth
    ctx.fillStyle = '#333'
    ctx.fillRect(x, y - 15, ally.width, 8)
    ctx.fillStyle = '#00ff00'
    ctx.fillRect(x + 1, y - 14, (ally.width - 2) * healthPercent, 6)
  })
}

function renderBullets() {
  if (!ctx) return

  bullets.value.forEach(bullet => {
    if (!bullet.active) return

    const x = bullet.x - cameraX.value
    const y = bullet.y

    if (bullet.isPlayerBullet) {
      ctx.fillStyle = '#ffff00'
      ctx.shadowColor = '#ffcc00'
      ctx.shadowBlur = 10
    } else {
      ctx.fillStyle = '#ff4444'
      ctx.shadowColor = '#ff0000'
      ctx.shadowBlur = 10
    }

    ctx.beginPath()
    ctx.arc(x + bullet.width / 2, y + bullet.height / 2, bullet.width / 2, 0, Math.PI * 2)
    ctx.fill()

    ctx.shadowBlur = 0
  })
}

function renderCoins() {
  if (!ctx) return

  coins.value.forEach(coin => {
    if (!coin.active) return

    const x = coin.x - cameraX.value
    const y = coin.y

    const pulse = Math.sin(Date.now() / 200) * 2

    ctx.fillStyle = '#ffcc00'
    ctx.shadowColor = '#ff9900'
    ctx.shadowBlur = 15

    ctx.beginPath()
    ctx.arc(x, y + pulse, 12, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ff9900'
    ctx.beginPath()
    ctx.arc(x, y + pulse, 8, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ffcc00'
    ctx.font = 'bold 10px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('$', x, y + pulse)

    ctx.shadowBlur = 0
  })
}

function renderExplosions() {
  if (!ctx) return

  explosions.value.forEach(exp => {
    const x = exp.x - cameraX.value
    const y = exp.y
    const size = 20 + exp.frame * 10
    const alpha = 1 - exp.frame * 0.1

    ctx.save()
    ctx.globalAlpha = alpha

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, size)
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(0.3, '#ffff00')
    gradient.addColorStop(0.6, '#ff6600')
    gradient.addColorStop(1, '#ff0000')

    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()
  })
}

function startGameLoop() {
  lastTime = performance.now()
  animationId = requestAnimationFrame(gameLoop)
}

function stopGameLoop() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
}

onMounted(() => {
  initKeyboardListeners()
  if (canvasRef.value) {
    ctx = canvasRef.value.getContext('2d')
    startGameLoop()
    canvasRef.value.focus()
  }
})

onUnmounted(() => {
  stopGameLoop()
})

watch(
  () => gameStore.gameState,
  (newState) => {
    if (newState === 'playing') {
      isPaused.value = false
      if (!animationId) {
        startGameLoop()
      }
    }
  }
)
</script>

<style scoped>
.game-screen {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #000;
  position: relative;
}

canvas {
  border: 2px solid #ff6b35;
  border-radius: 8px;
  box-shadow: 0 0 30px rgba(255, 107, 53, 0.3);
}

.game-hud {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  width: 1160px;
  pointer-events: none;
  z-index: 10;
}

.hud-left,
.hud-center,
.hud-right {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hud-item {
  background: rgba(0, 0, 0, 0.8);
  border: 2px solid #ff6b35;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: bold;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 10px;
}

.hud-label {
  color: #aaa;
  font-size: 12px;
}

.health-bar {
  width: 150px;
  height: 16px;
  background: #333;
  border: 1px solid #666;
  border-radius: 8px;
  overflow: hidden;
}

.health-fill {
  height: 100%;
  background: linear-gradient(90deg, #ff4444 0%, #ff6b35 50%, #00ff00 100%);
  transition: width 0.3s ease;
}

.health-text {
  font-size: 12px;
  min-width: 80px;
}

.weapon-name {
  color: #ffcc00;
  font-size: 16px;
}

.level-name {
  color: #00ccff;
  font-size: 18px;
}

.coin-count,
.score-count {
  color: #ffcc00;
  font-size: 18px;
}

.coin-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.coin-icon {
  width: 20px;
  height: 20px;
  background: linear-gradient(135deg, #ffcc00 0%, #ff9900 100%);
  border-radius: 50%;
  border: 2px solid #cc8800;
}

.weapon-selector {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  pointer-events: auto;
  z-index: 10;
}

.weapon-slot {
  background: rgba(0, 0, 0, 0.6);
  border: 2px solid #666;
  border-radius: 8px;
  padding: 10px 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: all 0.3s;
  opacity: 0.5;
}

.weapon-slot.unlocked {
  opacity: 1;
}

.weapon-slot.active {
  border-color: #ff6b35;
  background: rgba(255, 107, 53, 0.2);
  transform: scale(1.1);
}

.weapon-slot:hover {
  border-color: #ffcc00;
}

.weapon-key {
  font-size: 10px;
  color: #aaa;
  background: #333;
  padding: 2px 6px;
  border-radius: 4px;
}

.weapon-icon {
  font-size: 24px;
}

.weapon-name-small {
  font-size: 10px;
  color: #fff;
}

.shop-button {
  position: absolute;
  top: 20px;
  right: 40px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: bold;
  color: white;
  font-size: 14px;
  transition: all 0.3s;
  z-index: 20;
}

.shop-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(255, 107, 53, 0.5);
}

.shop-icon {
  font-size: 20px;
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.pause-panel {
  text-align: center;
}

.pause-title {
  font-size: 36px;
  color: #ff6b35;
  margin-bottom: 30px;
}

.pause-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
</style>
