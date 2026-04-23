import type { Position, Size } from '@/types'

export interface Rectangle extends Position, Size {}

export function checkCollision(a: Rectangle, b: Rectangle): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  )
}

export function checkPointInRectangle(point: Position, rect: Rectangle): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  )
}

export function getDistance(a: Position, b: Position): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  return Math.sqrt(dx * dx + dy * dy)
}

export function getOverlapX(a: Rectangle, b: Rectangle): number {
  const aRight = a.x + a.width
  const bRight = b.x + b.width
  
  const overlapLeft = Math.max(a.x, b.x)
  const overlapRight = Math.min(aRight, bRight)
  
  return overlapRight - overlapLeft
}

export function getOverlapY(a: Rectangle, b: Rectangle): number {
  const aBottom = a.y + a.height
  const bBottom = b.y + b.height
  
  const overlapTop = Math.max(a.y, b.y)
  const overlapBottom = Math.min(aBottom, bBottom)
  
  return overlapBottom - overlapTop
}
