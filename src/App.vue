<template>
  <div class="game-container">
    <MainMenu v-if="gameState === 'menu'" />
    <GameScreen v-else-if="gameState === 'playing'" />
    <ShopScreen v-else-if="gameState === 'shop'" />
    <GameOverScreen v-else-if="gameState === 'gameover' || gameState === 'victory'" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import MainMenu from '@/components/MainMenu.vue'
import GameScreen from '@/components/GameScreen.vue'
import ShopScreen from '@/components/ShopScreen.vue'
import GameOverScreen from '@/components/GameOverScreen.vue'

const gameStore = useGameStore()
const gameState = computed(() => gameStore.gameState)
</script>

<style scoped>
.game-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}
</style>
