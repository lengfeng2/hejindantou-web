import { ref, onMounted, onUnmounted } from 'vue'

export const keys = ref<Record<string, boolean>>({})
export const keyPressed = ref<Record<string, boolean>>({})

export function useKeyboard() {
  function handleKeyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase()
    if (!keys.value[key]) {
      keyPressed.value[key] = true
    }
    keys.value[key] = true
    
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault()
    }
  }

  function handleKeyUp(event: KeyboardEvent) {
    const key = event.key.toLowerCase()
    keys.value[key] = false
    keyPressed.value[key] = false
  }

  function isKeyDown(key: string): boolean {
    return keys.value[key.toLowerCase()] || false
  }

  function isKeyPressed(key: string): boolean {
    const pressed = keyPressed.value[key.toLowerCase()] || false
    if (pressed) {
      keyPressed.value[key.toLowerCase()] = false
    }
    return pressed
  }

  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
    window.removeEventListener('keyup', handleKeyUp)
  })

  return {
    keys,
    isKeyDown,
    isKeyPressed
  }
}

export const defaultControls = {
  moveLeft: ['a', 'arrowleft'],
  moveRight: ['d', 'arrowright'],
  jump: ['w', 'arrowup', ' '],
  shoot: ['j', 'ctrl'],
  switchWeapon1: ['1'],
  switchWeapon2: ['2'],
  switchWeapon3: ['3'],
  switchWeapon4: ['4'],
  pause: ['escape', 'p']
}
