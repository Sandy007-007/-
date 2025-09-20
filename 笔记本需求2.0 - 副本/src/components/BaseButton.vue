<template>
  <button
    :class="buttonClasses"
    :disabled="disabled || loading"
    @click="handleClick"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <div v-if="loading" class="loading-spinner"></div>
    <component 
      v-if="icon && !loading" 
      :is="icon" 
      :class="iconClasses"
    />
    <span v-if="$slots.default && !iconOnly" class="button-text">
      <slot></slot>
    </span>
  </button>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'danger', 'icon', 'text', 'ghost', 'success'].includes(value)
  },
  size: {
    type: String,
    default: 'medium',
    validator: (value) => ['small', 'medium', 'large', 'sm', 'xs'].includes(value)
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  icon: {
    type: [String, Object],
    default: null
  },
  iconOnly: {
    type: Boolean,
    default: false
  },
  block: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const isHovered = ref(false)

const handleClick = (event) => {
  if (!props.disabled && !props.loading) {
    emit('click', event)
  }
}

const handleMouseEnter = () => {
  isHovered.value = true
}

const handleMouseLeave = () => {
  isHovered.value = false
}

const buttonClasses = computed(() => {
  const classes = [
    'base-button',
    `base-button--${props.type}`,
    `base-button--${props.size}`
  ]
  
  if (props.disabled) classes.push('base-button--disabled')
  if (props.loading) classes.push('base-button--loading')
  if (props.iconOnly) classes.push('base-button--icon-only')
  if (props.block) classes.push('base-button--block')
  if (isHovered.value) classes.push('base-button--hovered')
  
  return classes
})

const iconClasses = computed(() => {
  const classes = ['button-icon']
  if (props.size === 'small') classes.push('button-icon--small')
  if (props.size === 'large') classes.push('button-icon--large')
  return classes
})
</script>

<style scoped>
.base-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 8px;
  font-family: 'HarmonyOS Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  user-select: none;
  overflow: hidden;
}

.base-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: inherit;
  transition: opacity 0.2s ease;
  opacity: 0;
  pointer-events: none;
}

/* 尺寸变体 */
.base-button--small,
.base-button--sm {
  padding: 6px 12px;
  font-size: 12px;
  line-height: 1.4;
  min-height: 28px;
}

.base-button--xs {
  padding: 4px 8px;
  font-size: 11px;
  line-height: 1.3;
  min-height: 24px;
}

.base-button--medium {
  padding: 8px 16px;
  font-size: 14px;
  line-height: 1.5;
  min-height: 36px;
}

.base-button--large {
  padding: 12px 24px;
  font-size: 16px;
  line-height: 1.5;
  min-height: 44px;
}

/* 主按钮 - 绿色渐变 */
.base-button--primary {
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
  color: white;
  box-shadow: 0 4px 20px rgba(34, 197, 94, 0.3);
}

.base-button--primary::before {
  background: linear-gradient(135deg, #15803d 0%, #14532d 100%);
}

.base-button--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(34, 197, 94, 0.5);
}

.base-button--primary.base-button--hovered::before {
  opacity: 1;
}

/* 次级按钮 - 毛玻璃效果 */
.base-button--secondary {
  background: rgba(255, 255, 255, 0.12);
  color: #333;
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.base-button--secondary::before {
  background: rgba(255, 255, 255, 0.2);
}

.base-button--secondary:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.base-button--secondary.base-button--hovered::before {
  opacity: 1;
}

/* 危险操作按钮 - 红橙渐变 */
.base-button--danger {
  background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
  color: white;
  box-shadow: 0 4px 20px rgba(255, 65, 108, 0.3);
  animation: pulse-danger 2s infinite;
}

.base-button--danger::before {
  background: linear-gradient(135deg, #ff5577 0%, #ff6644 100%);
}

.base-button--danger:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(255, 65, 108, 0.5);
  animation: none;
}

.base-button--danger.base-button--hovered::before {
  opacity: 1;
}

@keyframes pulse-danger {
  0%, 100% {
    box-shadow: 0 4px 20px rgba(255, 65, 108, 0.3);
  }
  50% {
    box-shadow: 0 4px 20px rgba(255, 65, 108, 0.6);
  }
}

/* 图标按钮 - 圆形背景 */
.base-button--icon {
  background: rgba(34, 197, 94, 0.1);
  color: #16a34a;
  border-radius: 50%;
  padding: 8px;
  min-width: 36px;
  min-height: 36px;
}

.base-button--icon::before {
  background: rgba(34, 197, 94, 0.2);
  border-radius: 50%;
}

.base-button--icon:hover {
  transform: rotate(5deg) scale(1.05);
  background: rgba(34, 197, 94, 0.15);
}

.base-button--icon.base-button--hovered::before {
  opacity: 1;
}

/* 文字按钮 */
.base-button--text {
  background: transparent;
  color: #16a34a;
  padding: 4px 8px;
  position: relative;
}

.base-button--text::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: #16a34a;
  transition: all 0.2s ease;
  transform: translateX(-50%);
}

.base-button--text:hover {
  transform: scale(1.1);
}

.base-button--text:hover::after {
  width: 100%;
}

/* 幽灵按钮 - 透明背景带边框 */
.base-button--ghost {
  background: transparent;
  color: #16a34a;
  border: 1px solid rgba(22, 163, 74, 0.3);
}

.base-button--ghost::before {
  background: rgba(22, 163, 74, 0.05);
}

.base-button--ghost:hover {
  border-color: #16a34a;
  transform: translateY(-1px);
}

.base-button--ghost.base-button--hovered::before {
  opacity: 1;
}

/* 成功按钮 - 绿色渐变 */
.base-button--success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  box-shadow: 0 4px 20px rgba(16, 185, 129, 0.3);
}

.base-button--success::before {
  background: linear-gradient(135deg, #34d399 0%, #10b981 100%);
}

.base-button--success:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(16, 185, 129, 0.5);
}

.base-button--success.base-button--hovered::before {
  opacity: 1;
}

/* 图标样式 */
.button-icon {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}

.button-icon--small {
  width: 14px;
  height: 14px;
}

.button-icon--large {
  width: 18px;
  height: 18px;
}

.base-button--icon .button-icon {
  width: 20px;
  height: 20px;
}

/* 仅图标按钮 */
.base-button--icon-only {
  padding: 8px;
  min-width: 36px;
}

.base-button--icon-only.base-button--small {
  padding: 6px;
  min-width: 28px;
}

.base-button--icon-only.base-button--large {
  padding: 12px;
  min-width: 44px;
}

/* 块级按钮 */
.base-button--block {
  width: 100%;
}

/* 禁用状态 */
.base-button--disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

.base-button--disabled:hover {
  transform: none !important;
  box-shadow: none !important;
}

/* 加载状态 */
.base-button--loading {
  cursor: wait;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.button-text {
  white-space: nowrap;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .base-button {
    min-height: 44px;
    padding: 12px 16px;
    font-size: 16px;
  }
  
  .base-button--small {
    min-height: 36px;
    padding: 8px 12px;
    font-size: 14px;
  }
  
  .base-button--large {
    min-height: 52px;
    padding: 16px 24px;
    font-size: 18px;
  }
  
  .base-button--icon {
    min-width: 44px;
    min-height: 44px;
    padding: 12px;
  }
  
  .base-button--icon .button-icon {
    width: 24px;
    height: 24px;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .base-button--secondary {
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
    border-color: rgba(255, 255, 255, 0.12);
  }
  
  .base-button--secondary::before {
    background: rgba(255, 255, 255, 0.16);
  }
  
  .base-button--text {
    color: #8b5cf6;
  }
  
  .base-button--text::after {
    background: #8b5cf6;
  }
  
  .base-button--icon {
    background: rgba(139, 92, 246, 0.1);
    color: #8b5cf6;
  }
  
  .base-button--icon::before {
    background: rgba(139, 92, 246, 0.2);
  }
}
</style>