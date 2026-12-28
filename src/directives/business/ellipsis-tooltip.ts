import type { UseTooltipProps } from 'element-plus'
import type { Directive } from 'vue'
import { ElTooltip } from 'element-plus'
import { isPlainObject } from 'lodash-es'
import { render } from 'vue'

type TooltipValue = string | Partial<UseTooltipProps>

interface TooltipContext {
  container?: HTMLElement
  vm?: VNode
  binding: DirectiveBinding<TooltipValue>
  onMouseEnter: () => void
}

const contextMap = new WeakMap<HTMLElement, TooltipContext>()

const parseBinding = (el: HTMLElement, binding: DirectiveBinding<TooltipValue>) => {
  const { value } = binding
  let elTooltipProps: Partial<UseTooltipProps> = {}

  if (typeof value === 'string') {
    elTooltipProps.content = value
  } else if (!value) {
    elTooltipProps.content = el.textContent ?? ''
  } else if (value && isPlainObject(value)) {
    elTooltipProps = { ...value, content: value.content ?? el.textContent ?? '' }
  }

  return elTooltipProps
}

const clean = (ctx: TooltipContext) => {
  if (ctx.container) {
    render(null, ctx.container)
    ctx.container.remove()
  }
  ctx.vm = undefined
  ctx.container = undefined
}

const handleMouseEnter = (el: HTMLElement, ctx: TooltipContext) => {
  const { binding } = ctx
  const elTooltipProps = parseBinding(el, binding)
  // 使用 1px 容差值，避免 iOS Safari 亚像素渲染导致的误差问题
  const tolerance = 1
  const isOverflow =
    el.scrollWidth - el.clientWidth > tolerance || el.scrollHeight - el.clientHeight > tolerance

  if (!isOverflow || elTooltipProps.disabled) {
    clean(ctx)
    return
  }

  if (!ctx.vm) {
    const vm = h(ElTooltip, {
      virtualTriggering: true,
      virtualRef: el,
      placement: 'top',
      showAfter: 200,
      popperClass: 'max-w-300',
      ...elTooltipProps
    })

    if (binding.instance && binding.instance.$) {
      vm.appContext = binding.instance.$.appContext
    }

    ctx.vm = vm
  }
  if (!ctx.container) {
    ctx.container = document.createElement('div')
  }
  render(ctx.vm, ctx.container)
  if (elTooltipProps.trigger === 'hover' || !elTooltipProps.trigger) {
    ctx.vm.component!.exposed!.onOpen()
  }
}

export type TooltipDirective = Directive<HTMLElement, string>

/**
 * 超出部分显示略号的 tooltip 指令
 */
export const EllipsisTooltip: TooltipDirective = {
  mounted(el: HTMLElement, binding: DirectiveBinding<TooltipValue>) {
    const ctx: TooltipContext = {
      binding,
      onMouseEnter: () => handleMouseEnter(el, ctx)
    }
    contextMap.set(el, ctx)
    el.addEventListener('mouseenter', contextMap.get(el)!.onMouseEnter)
  },
  updated(el: HTMLElement, binding: DirectiveBinding<TooltipValue>) {
    const ctx = contextMap.get(el)
    if (!ctx) return
    // 绑定值变化时更新引用，并销毁已渲染的旧 tooltip，确保下次触发时使用最新值
    if (ctx.binding.value !== binding.value) {
      ctx.binding = binding
      clean(ctx)
    }
  },
  beforeUnmount(el: HTMLElement) {
    const ctx = contextMap.get(el)!
    el.removeEventListener('mouseenter', contextMap.get(el)!.onMouseEnter)
    clean(ctx)
    contextMap.delete(el)
  }
}

export function setupEllipsisTooltip(app: App): void {
  app.directive('auth', EllipsisTooltip)
}
