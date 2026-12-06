<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { Handle, Position } from "@vue-flow/core"
import { cn } from "@/registry/edmi/lib/utils"
import { Card } from "@/registry/edmi/ui/card"
import type { Elevation } from "@/registry/edmi/ui/elevation"

interface NodeHandles {
  target?: boolean
  source?: boolean
}

const props = withDefaults(defineProps<{
  class?: HTMLAttributes["class"]
  handles?: NodeHandles
  /** Ring state. Inside Vue Flow the `selected` class on the node wrapper does the same. */
  selected?: boolean
  /** ✦ depth: sunken -1, flat 0, raised +1, floating +2. */
  elevation?: Elevation
}>(), {
  selected: false,
  elevation: undefined,
})

const handleClass = "size-2.5 rounded-full border-2 border-muted-foreground bg-card"
</script>

<template>
  <Card
    data-slot="ai-node"
    :data-selected="props.selected ? '' : undefined"
    :elevation="props.elevation"
    :class="cn(
      'relative size-full h-auto w-60 gap-0 overflow-visible rounded-[calc(var(--radius)*1.2)] py-0',
      'data-[selected]:border-ring data-[selected]:shadow-ring [.selected_&]:border-ring [.selected_&]:shadow-ring [.vue-flow__node:focus-visible_&]:border-ring [.vue-flow__node:focus-visible_&]:shadow-ring',
      props.class,
    )"
  >
    <Handle v-if="props.handles?.target" :class="handleClass" :position="Position.Left" type="target" />
    <Handle v-if="props.handles?.source" :class="handleClass" :position="Position.Right" type="source" />
    <slot />
  </Card>
</template>
