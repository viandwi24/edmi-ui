<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { provide, useId } from 'vue'
import { cn } from '@/registry/edmi/lib/utils'
import type { Elevation } from '@/registry/edmi/ui/elevation'
import { KANBAN_COLUMN_KEY } from './context'

const props = defineProps<{
  /** ✦ depth of every `KanbanItem` (items may override) */
  elevation?: Elevation
  class?: HTMLAttributes['class']
  title: string
  /** Right header meta, e.g. "1/3". */
  meta?: string
}>()

const titleId = useId()

provide(KANBAN_COLUMN_KEY, {
  get elevation() { return props.elevation },
})
</script>

<template>
  <!-- Sunken stage column holding `KanbanItem` cards. -->
  <div
    data-slot="kanban-column"
    :class="cn('flex w-[282px] flex-col gap-2 rounded-lg border border-sk-bd bg-sk-bg p-2.5 shadow-sunken', props.class)"
  >
    <div class="flex items-center justify-between px-1 pt-0.5 pb-1 font-mono text-[11px] text-muted-foreground">
      <span :id="titleId">{{ title }}</span>
      <span v-if="meta">{{ meta }}</span>
    </div>
    <div role="list" :aria-labelledby="titleId" class="flex flex-col gap-2">
      <slot />
    </div>
  </div>
</template>
