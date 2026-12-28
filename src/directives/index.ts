import type { App } from 'vue'
import { setupAuthDirective, type AuthDirective } from './core/auth'
import { setupRolesDirective, type RolesDirective } from './core/roles'
import { setupEllipsisTooltip, type TooltipDirective } from './business/ellipsis-tooltip'
import { setupHighlightDirective, type HighlightDirective } from './business/highlight'
import { setupRippleDirective, type RippleDirective } from './business/ripple'

export function setupGlobDirectives(app: App) {
  setupAuthDirective(app) // 权限指令
  setupRolesDirective(app) // 角色权限指令
  setupEllipsisTooltip(app) // el-tooltip
  setupHighlightDirective(app) // 高亮指令
  setupRippleDirective(app) // 水波纹指令
}

export type { AuthDirective, RolesDirective, TooltipDirective, HighlightDirective, RippleDirective }
