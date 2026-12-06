<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/registry/edmi/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <div
    data-slot="drawer-header"
    :class="cn('flex flex-col gap-1 text-center group-data-[swipe-direction=left]/drawer-content:text-start group-data-[swipe-direction=right]/drawer-content:text-start', props.class)"
  >
    <slot />
  </div>
</template>
