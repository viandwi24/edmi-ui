<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "@/registry/edmi/lib/utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
}>()
</script>

<template>
  <blockquote
    data-slot="ai-inline-citation-quote"
    :class="cn('mt-2.5 border-s-2 border-border ps-2.5 text-[12.5px] text-foreground-2', props.class)"
  >
    <slot />
  </blockquote>
</template>
