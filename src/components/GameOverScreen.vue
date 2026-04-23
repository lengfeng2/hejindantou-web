<template>
  <div class="game-over-screen">
    <div class="game-over-bg">
      <div class="scanlines"></div>
    </div>
    
    <div class="game-over-content">
      <div class="result-panel game-panel">
        <h1 class="result-title" :class="{ victory: isVictory }">
          {{ isVictory ? '🎉 任务完成!' : '💀 任务失败' }}
        </h1>
        
        <div class="result-stats">
          <div class="stat-item">
            <span class="stat-label">最终分数</span>
            <span class="stat-value score">{{ player.score }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">获得金币</span>
            <span class="stat-value coins">{{ player.coins }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">完成关卡</span>
            <span class="stat-value">{{ completedLevels }}</span>
          </div>
        </div>

        <div class="result-message" v-if="isVictory">
          <p>恭喜你完成了所有关卡！</p>
          <p>你是真正的合金弹头战士！</p>
        </div>
        <div class="result-message" v-else>
          <p>你的战斗已经结束...</p>
          <p>但不要放弃，再次挑战！</p>
        </div>

        <div class="result-buttons">
          <button class="game-button primary pulse" @click="restartGame">
            重新开始
          </button>
          <button class="game-button secondary" @click="backToMenu">
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'

const gameStore = useGameStore()

const player = computed(() => gameStore.player)
const levels = computed(() => gameStore.levels)
const isVictory = computed(() => gameStore.gameState === 'victory')

const completedLevels = computed(() => {
  return levels.value.filter(l => l.completed).length
})

function restartGame() {
  gameStore.startGame()
}

function backToMenu() {
  gameStore.setGameState('menu')
}
</script>

<style scoped>
.game-over-screen {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.game-over-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a0000 0%, #2a0000 50%, #0a0000 100%);
}

.scanlines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.15),
    rgba(0, 0, 0, 0.15) 1px,
    transparent 1px,
    transparent 2px
  );
  pointer-events: none;
}

.game-over-content {
  position: relative;
  z-index: 10;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  padding: 40px;
}

.result-panel {
  text-align: center;
  min-width: 500px;
  padding: 50px;
  background: rgba(26, 0, 0, 0.95);
  border-color: #ff4444;
}

.result-title {
  font-size: 48px;
  margin-bottom: 40px;
  color: #ff4444;
  text-shadow: 0 0 20px rgba(255, 68, 68, 0.5);
}

.result-title.victory {
  color: #00ff66;
  text-shadow: 0 0 20px rgba(0, 255, 102, 0.5);
}

.result-stats {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 40px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 25px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.stat-label {
  font-size: 18px;
  color: #aaa;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
}

.stat-value.score {
  color: #00ccff;
}

.stat-value.coins {
  color: #ffcc00;
}

.result-message {
  margin-bottom: 40px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 10px;
}

.result-message p {
  font-size: 16px;
  color: #888;
  margin: 8px 0;
}

.result-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.game-button {
  min-width: 250px;
  padding: 16px 40px;
  font-size: 18px;
}

.game-button.primary {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
}

.game-button.secondary {
  background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
}
</style>
