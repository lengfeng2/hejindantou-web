import { ref } from 'vue'

export const keys = ref<Record<string, boolean>>({})
export const keyPressed = ref<Record<string, boolean>>({})
const keyConsumed = ref<Record<string, boolean>>({})

let listenersInitialized = false

function handleKeyDown(event: KeyboardEvent) {
  const key = event.key.toLowerCase()
  
  if (!keys.value[key]) {
    keyPressed.value[key] = true
    keyConsumed.value[key] = false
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
  keyConsumed.value[key] = false
}

export function initKeyboardListeners() {
  if (listenersInitialized) return
  
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('keyup', handleKeyUp)
  
  window.addEventListener('blur', () => {
    keys.value = {}
    keyPressed.value = {}
    keyConsumed.value = {}
  })
  
  listenersInitialized = true
}

export function isKeyDown(key: string): boolean {
  return keys.value[key.toLowerCase()] || false
}

export function isKeyPressed(key: string): boolean {
  const lowerKey = key.toLowerCase()
  const pressed = keyPressed.value[lowerKey] && !keyConsumed.value[lowerKey]
  if (pressed) {
    keyConsumed.value[lowerKey] = true
  }
  return pressed
}

export function isAnyKeyDown(keysList: string[]): boolean {
  return keysList.some(key => isKeyDown(key))
}

export function isAnyKeyPressed(keysList: string[]): boolean {
  return keysList.some(key => isKeyPressed(key))
}

export function useKeyboard() {
  initKeyboardListeners()
  
  return {
    keys,
    isKeyDown,
    isKeyPressed,
    isAnyKeyDown,
    isAnyKeyPressed
  }
}

export const defaultControls = {
  moveLeft: ['a', 'arrowleft'],
  moveRight: ['d', 'arrowright'],
  jump: ['w', 'arrowup', ' '],
  shoot: ['j', 'control'],
  switchWeapon1: ['1'],
  switchWeapon2: ['2'],
  switchWeapon3: ['3'],
  switchWeapon4: ['4'],
  pause: ['escape'],
  shop: ['p']
}
