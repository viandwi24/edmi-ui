<script setup lang="ts">
import type { Component, CSSProperties, HTMLAttributes } from "vue"
import { motion, useReducedMotion } from "motion-v"
import { computed, useSlots } from "vue"
import { cn } from "@/registry/edmi/lib/utils"

export interface TextShimmerProps {
  as?: keyof HTMLElementTagNameMap
  class?: HTMLAttributes["class"]
  /** Seconds per sweep. */
  duration?: number
  /** Highlight width per character, in px. */
  spread?: number
  /** Announce the text as a polite status (default). Pass `false` inside a control or an existing live region. */
  live?: boolean
}

const props = withDefaults(defineProps<TextShimmerProps>(), {
  as: "p",
  duration: 2,
  spread: 2,
  live: true,
})

const slots = useSlots()
const reduceMotion = useReducedMotion()

const textContent = computed(() => {
  const defaultSlot = slots.default?.()
  if (!defaultSlot || defaultSlot.length === 0)
    return ""
  return defaultSlot
    .map(vnode => (typeof vnode.children === "string" ? vnode.children : ""))
    .join("")
})

const dynamicSpread = computed(() => (textContent.value?.length ?? 0) * props.spread)

// The sweep is a --foreground highlight over --muted-foreground text; the 0-alpha stops only shape the
// gradient inside the text clip (no surface is transparent, DESIGN §4.16).
const componentClasses = computed(() => cn(
  "relative inline-block bg-[length:250%_100%,auto] bg-clip-text text-transparent",
  "[--bg:linear-gradient(90deg,#0000_calc(50%-var(--spread)),var(--foreground),#0000_calc(50%+var(--spread)))] [background-repeat:no-repeat,padding-box]",
  props.class,
))

const componentStyle = computed((): CSSProperties => ({
  "--spread": `${dynamicSpread.value}px`,
  "backgroundImage": "var(--bg), linear-gradient(var(--muted-foreground), var(--muted-foreground))",
}))

const MotionComponent = computed(() => (motion[props.as as keyof typeof motion] || motion.p) as Component)
</script>

<template>
  <component
    :is="MotionComponent"
    data-slot="ai-shimmer"
    :role="live ? 'status' : undefined"
    :class="componentClasses"
    :style="componentStyle"
    :initial="{ backgroundPosition: '100% center' }"
    :animate="{ backgroundPosition: reduceMotion ? '100% center' : '0% center' }"
    :transition="reduceMotion ? { duration: 0 } : {
      repeat: Number.POSITIVE_INFINITY,
      duration,
      ease: 'linear',
    }"
  >
    <slot />
  </component>
</template>
