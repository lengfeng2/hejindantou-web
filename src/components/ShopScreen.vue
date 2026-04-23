<template>
  <div class="shop-screen">
    <div class="shop-bg"></div>
    
    <div class="shop-content">
      <div class="shop-header">
        <h1 class="shop-title">🏪 军火商店</h1>
        <div class="player-coins">
          <div class="coin-icon"></div>
          <span class="coin-count">{{ player.coins }}</span>
        </div>
        <button class="close-btn" @click="closeShop">✕</button>
      </div>

      <div class="shop-tabs">
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'weapons' }"
          @click="activeTab = 'weapons'"
        >
          🔫 武器
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'upgrades' }"
          @click="activeTab = 'upgrades'"
        >
          ⚡ 升级
        </button>
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'allies' }"
          @click="activeTab = 'allies'"
        >
          👥 友军
        </button>
      </div>

      <div class="shop-items">
        <div v-if="activeTab === 'weapons'" class="items-grid">
          <div
            v-for="(weapon, key) in weapons"
            :key="key"
            class="shop-item"
            :class="{ owned: weapon.unlocked, selected: player.weapon === key }"
          >
            <div class="item-icon">{{ getWeaponIcon(key) }}</div>
            <div class="item-info">
              <h3 class="item-name">{{ weapon.name }}</h3>
              <div class="item-stats">
                <span>伤害: {{ weapon.damage }}</span>
                <span>射速: {{ Math.round(1000 / weapon.fireRate) }}/秒</span>
              </div>
              <div class="item-description">
                {{ getWeaponDescription(key) }}
              </div>
            </div>
            <div class="item-actions">
              <button
                v-if="!weapon.unlocked"
                class="buy-btn"
                :class="{ disabled: player.coins < weapon.cost }"
                @click="buyWeapon(key)"
              >
                💰 {{ weapon.cost }}
              </button>
              <button
                v-else
                class="equip-btn"
                :class="{ active: player.weapon === key }"
                @click="equipWeapon(key)"
              >
                {{ player.weapon === key ? '✓ 已装备' : '装备' }}
              </button>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'upgrades'" class="items-grid">
          <div
            v-for="upgrade in upgrades"
            :key="upgrade.id"
            class="shop-item"
          >
            <div class="item-icon">{{ upgrade.icon }}</div>
            <div class="item-info">
              <h3 class="item-name">{{ upgrade.name }}</h3>
              <div class="upgrade-level">
                等级: {{ upgrade.currentLevel }} / {{ upgrade.maxLevel }}
              </div>
              <div class="item-description">
                {{ upgrade.description }}
              </div>
            </div>
            <div class="item-actions">
              <button
                v-if="upgrade.currentLevel < upgrade.maxLevel"
                class="buy-btn"
                :class="{ disabled: player.coins < getUpgradeCost(upgrade) }"
                @click="buyUpgrade(upgrade.id)"
              >
                💰 {{ getUpgradeCost(upgrade) }}
              </button>
              <span
                v-else
                class="max-level"
              >
                ✓ 已满级
              </span>
            </div>
          </div>
        </div>

        <div v-if="activeTab === 'allies'" class="items-grid">
          <div
            v-for="ally in allyTypes"
            :key="ally.id"
            class="shop-item"
          >
            <div class="item-icon">{{ ally.icon }}</div>
            <div class="item-info">
              <h3 class="item-name">{{ ally.name }}</h3>
              <div class="item-stats">
                <span>伤害: {{ ally.damage }}</span>
                <span>生命: {{ ally.health }}</span>
              </div>
              <div class="item-description">
                {{ ally.description }}
              </div>
            </div>
            <div class="item-actions">
              <button
                class="buy-btn"
                :class="{ disabled: player.coins < ally.cost }"
                @click="summonAlly(ally)"
              >
                💰 {{ ally.cost }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="shop-footer">
        <button class="game-button primary" @click="closeShop">
          返回游戏
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import type { Ally } from '@/types'

const gameStore = useGameStore()
const activeTab = ref<'weapons' | 'upgrades' | 'allies'>('weapons')

const player = computed(() => gameStore.player)
const weapons = computed(() => gameStore.weapons)

interface Upgrade {
  id: string
  name: string
  icon: string
  description: string
  baseCost: number
  costMultiplier: number
  maxLevel: number
  currentLevel: number
}

const upgrades = ref<Upgrade[]>([
  {
    id: 'health',
    name: '生命强化',
    icon: '❤️',
    description: '增加最大生命值',
    baseCost: 100,
    costMultiplier: 1.5,
    maxLevel: 5,
    currentLevel: 0
  },
  {
    id: 'damage',
    name: '火力增强',
    icon: '💥',
    description: '增加所有武器伤害',
    baseCost: 150,
    costMultiplier: 1.6,
    maxLevel: 5,
    currentLevel: 0
  },
  {
    id: 'speed',
    name: '速度提升',
    icon: '⚡',
    description: '增加移动速度',
    baseCost: 120,
    costMultiplier: 1.4,
    maxLevel: 3,
    currentLevel: 0
  },
  {
    id: 'armor',
    name: '护甲强化',
    icon: '🛡️',
    description: '减少受到的伤害',
    baseCost: 200,
    costMultiplier: 1.7,
    maxLevel: 5,
    currentLevel: 0
  }
])

interface AllyType {
  id: string
  name: string
  icon: string
  description: string
  damage: number
  health: number
  fireRate: number
  cost: number
}

const allyTypes = ref<AllyType[]>([
  {
    id: 'soldier',
    name: '突击士兵',
    icon: '🎖️',
    description: '基础友军单位，射速快但伤害一般',
    damage: 8,
    health: 50,
    fireRate: 400,
    cost: 100
  },
  {
    id: 'heavy',
    name: '重装战士',
    icon: '💪',
    description: '高生命值，高伤害但射速较慢',
    damage: 20,
    health: 150,
    fireRate: 1000,
    cost: 250
  },
  {
    id: 'sniper',
    name: '狙击手',
    icon: '🎯',
    description: '超远射程，超高伤害，精准打击',
    damage: 35,
    health: 40,
    fireRate: 1500,
    cost: 300
  }
])

function getWeaponIcon(key: string): string {
  const iconMap: Record<string, string> = {
    pistol: '🔫',
    machinegun: '💥',
    shotgun: '🔥',
    rocket: '🚀'
  }
  return iconMap[key] || '?'
}

function getWeaponDescription(key: string): string {
  const descMap: Record<string, string> = {
    pistol: '基础武器，无限弹药，射速一般',
    machinegun: '高射速武器，适合对付成群敌人',
    shotgun: '近距离高伤害，扩散攻击',
    rocket: '高伤害范围武器，对付重甲敌人'
  }
  return descMap[key] || ''
}

function getUpgradeCost(upgrade: Upgrade): number {
  return Math.round(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.currentLevel))
}

function buyWeapon(weaponKey: string) {
  const weapon = weapons.value[weaponKey]
  if (weapon && !weapon.unlocked && player.value.coins >= weapon.cost) {
    gameStore.addCoins(-weapon.cost)
    gameStore.unlockWeapon(weaponKey)
  }
}

function equipWeapon(weaponKey: string) {
  const weapon = weapons.value[weaponKey]
  if (weapon && weapon.unlocked) {
    gameStore.switchWeapon(weaponKey)
  }
}

function buyUpgrade(upgradeId: string) {
  const upgrade = upgrades.value.find(u => u.id === upgradeId)
  if (upgrade && upgrade.currentLevel < upgrade.maxLevel) {
    const cost = getUpgradeCost(upgrade)
    if (player.value.coins >= cost) {
      gameStore.addCoins(-cost)
      upgrade.currentLevel++
      applyUpgrade(upgrade)
    }
  }
}

function applyUpgrade(upgrade: Upgrade) {
  switch (upgrade.id) {
    case 'health':
      gameStore.player.maxHealth += 20
      gameStore.player.health = Math.min(
        gameStore.player.health + 20,
        gameStore.player.maxHealth
      )
      break
    case 'damage':
      Object.values(gameStore.weapons).forEach(weapon => {
        weapon.damage = Math.round(weapon.damage * 1.15)
      })
      break
    case 'speed':
      break
    case 'armor':
      break
  }
}

function summonAlly(allyType: AllyType) {
  if (player.value.coins >= allyType.cost) {
    gameStore.addCoins(-allyType.cost)

    const ally: Ally = {
      id: `ally-${Date.now()}-${Math.random()}`,
      x: player.value.x + (player.value.facing === 'right' ? 60 : -60),
      y: player.value.y,
      width: 35,
      height: 55,
      vx: 0,
      vy: 0,
      health: allyType.health,
      maxHealth: allyType.health,
      active: true,
      facing: player.value.facing,
      type: allyType.id as any,
      damage: allyType.damage,
      fireRate: allyType.fireRate,
      lastShot: 0,
      target: null
    }

    gameStore.allies.push(ally)
  }
}

function closeShop() {
  gameStore.setGameState('playing')
}
</script>

<style scoped>
.shop-screen {
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.shop-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%231a1a2e" width="100" height="100"/><circle fill="%232a2a3e" cx="25" cy="25" r="2"/><circle fill="%232a2a3e" cx="75" cy="75" r="2"/><circle fill="%232a2a3e" cx="75" cy="25" r="1.5"/><circle fill="%232a2a3e" cx="25" cy="75" r="1.5"/></svg>');
  opacity: 0.5;
}

.shop-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid #ff6b35;
  border-radius: 12px;
  margin-bottom: 20px;
}

.shop-title {
  font-size: 32px;
  color: #ff6b35;
  margin: 0;
}

.player-coins {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 204, 0, 0.2);
  padding: 10px 20px;
  border-radius: 8px;
  border: 1px solid #ffcc00;
}

.coin-icon {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #ffcc00 0%, #ff9900 100%);
  border-radius: 50%;
  border: 2px solid #cc8800;
}

.coin-count {
  font-size: 24px;
  font-weight: bold;
  color: #ffcc00;
}

.close-btn {
  background: none;
  border: 2px solid #666;
  color: #aaa;
  font-size: 24px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s;
}

.close-btn:hover {
  border-color: #ff6b35;
  color: #ff6b35;
}

.shop-tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.tab-btn {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: bold;
  border: 2px solid #666;
  background: rgba(0, 0, 0, 0.3);
  color: #aaa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.tab-btn:hover {
  border-color: #ffcc00;
  color: #ffcc00;
}

.tab-btn.active {
  border-color: #ff6b35;
  background: rgba(255, 107, 53, 0.2);
  color: #ff6b35;
}

.shop-items {
  flex: 1;
  overflow-y: auto;
  padding-right: 10px;
}

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
}

.shop-item {
  display: flex;
  gap: 15px;
  padding: 20px;
  background: rgba(0, 0, 0, 0.5);
  border: 2px solid #444;
  border-radius: 12px;
  transition: all 0.3s;
}

.shop-item:hover {
  border-color: #ff6b35;
  transform: translateY(-2px);
}

.shop-item.owned {
  border-color: #00cc66;
}

.shop-item.selected {
  border-color: #ffcc00;
  box-shadow: 0 0 20px rgba(255, 204, 0, 0.3);
}

.item-icon {
  font-size: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.item-name {
  font-size: 18px;
  color: #fff;
  margin: 0;
}

.item-stats {
  display: flex;
  gap: 15px;
  font-size: 14px;
  color: #aaa;
}

.upgrade-level {
  font-size: 14px;
  color: #00ccff;
  font-weight: bold;
}

.item-description {
  font-size: 13px;
  color: #888;
  line-height: 1.4;
}

.item-actions {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-end;
  gap: 10px;
}

.buy-btn {
  padding: 10px 20px;
  font-size: 16px;
  font-weight: bold;
  border: none;
  background: linear-gradient(135deg, #ffcc00 0%, #ff9900 100%);
  color: #000;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 100px;
}

.buy-btn:hover:not(.disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(255, 204, 0, 0.5);
}

.buy-btn.disabled {
  background: #444;
  color: #666;
  cursor: not-allowed;
}

.equip-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: bold;
  border: 2px solid #666;
  background: transparent;
  color: #aaa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 100px;
}

.equip-btn:hover {
  border-color: #ff6b35;
  color: #ff6b35;
}

.equip-btn.active {
  border-color: #00cc66;
  background: rgba(0, 204, 102, 0.2);
  color: #00cc66;
}

.max-level {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: bold;
  color: #00cc66;
  background: rgba(0, 204, 102, 0.1);
  border-radius: 8px;
}

.shop-footer {
  display: flex;
  justify-content: center;
  padding: 20px;
  margin-top: 20px;
}

::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #ff6b35;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #ff8c5a;
}
</style>
