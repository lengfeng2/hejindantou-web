<template>
  <div class="main-menu">
    <div class="menu-bg">
      <div class="stars" v-for="i in 50" :key="i" :style="getStarStyle(i)"></div>
    </div>
    
    <div class="menu-content slide-in">
      <h1 class="game-title">合金弹头</h1>
      <p class="game-subtitle">METAL SLUG - WEB EDITION</p>
      
      <div class="menu-buttons">
        <button class="game-button primary pulse" @click="startGame">
          开始游戏
        </button>
        <button class="game-button secondary" @click="showControls">
          操作说明
        </button>
      </div>

      <div class="controls-panel" v-if="showControlsPanel">
        <div class="controls-header">
          <h3>操作说明</h3>
          <button class="close-btn" @click="showControlsPanel = false">✕</button>
        </div>
        <div class="controls-content">
          <div class="control-item">
            <span class="control-key">A / ←</span>
            <span class="control-desc">向左移动</span>
          </div>
          <div class="control-item">
            <span class="control-key">D / →</span>
            <span class="control-desc">向右移动</span>
          </div>
          <div class="control-item">
            <span class="control-key">W / ↑ / 空格</span>
            <span class="control-desc">跳跃</span>
          </div>
          <div class="control-item">
            <span class="control-key">J / Ctrl</span>
            <span class="control-desc">射击</span>
          </div>
          <div class="control-item">
            <span class="control-key">1 2 3 4</span>
            <span class="control-desc">切换武器</span>
          </div>
          <div class="control-item">
            <span class="control-key">ESC / P</span>
            <span class="control-desc">暂停 / 商店</span>
          </div>
        </div>
      </div>
    </div>

    <div class="footer-info">
      <p>Vue3 + TypeScript + Pinia + Vite</p>
      <p>横版射击攻防游戏</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useGameStore } from '@/stores/gameStore'

const gameStore = useGameStore()
const showControlsPanel = ref(false)

function startGame() {
  gameStore.startGame()
}

function showControls() {
  showControlsPanel.value = true
}

function getStarStyle(index: number) {
  const x = Math.random() * 100
  const y = Math.random() * 100
  const size = Math.random() * 3 + 1
  const delay = Math.random() * 3
  return {
    left: `${x}%`,
    top: `${y}%`,
    width: `${size}px`,
    height: `${size}px`,
    animationDelay: `${delay}s`
  }
}
</script>

<style scoped>
.main-menu {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

.menu-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.stars {
  position: absolute;
  background: white;
  border-radius: 50%;
  animation: twinkle 2s infinite;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

.menu-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 40px;
}

.game-title {
  font-size: 80px;
  font-weight: bold;
  margin-bottom: 10px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 30%, #ffcc00 60%, #ff6b35 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 4px 20px rgba(255, 107, 53, 0.5);
  letter-spacing: 8px;
}

.game-subtitle {
  font-size: 24px;
  color: #aaa;
  margin-bottom: 60px;
  letter-spacing: 4px;
}

.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.game-button {
  min-width: 280px;
  padding: 18px 48px;
  font-size: 22px;
  font-weight: bold;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 2px;
  position: relative;
  overflow: hidden;
}

.game-button.primary {
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  color: white;
  box-shadow: 0 6px 25px rgba(255, 107, 53, 0.5);
}

.game-button.primary:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 10px 35px rgba(255, 107, 53, 0.7);
}

.game-button.secondary {
  background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
  color: white;
  box-shadow: 0 6px 25px rgba(74, 85, 104, 0.4);
}

.game-button.secondary:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 10px 35px rgba(74, 85, 104, 0.6);
}

.controls-panel {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(26, 26, 46, 0.98);
  border: 2px solid #ff6b35;
  border-radius: 20px;
  padding: 30px;
  min-width: 450px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8);
  z-index: 100;
}

.controls-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid #ff6b35;
}

.controls-header h3 {
  font-size: 28px;
  color: #ff6b35;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  color: #aaa;
  font-size: 24px;
  cursor: pointer;
  transition: color 0.3s;
}

.close-btn:hover {
  color: #ff6b35;
}

.controls-content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.control-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  transition: background 0.3s;
}

.control-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.control-key {
  font-family: 'Courier New', monospace;
  background: #ff6b35;
  color: white;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: bold;
  font-size: 14px;
}

.control-desc {
  color: #ccc;
  font-size: 16px;
}

.footer-info {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  text-align: center;
  color: #666;
  font-size: 14px;
}

.footer-info p {
  margin: 5px 0;
}
</style>
