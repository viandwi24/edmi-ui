<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { ButtonVariants } from "@/registry/edmi/ui/button"
import { computed } from "vue"
import { cn } from "@/registry/edmi/lib/utils"
import { Button } from "@/registry/edmi/ui/button"
import type { Elevation } from "@/registry/edmi/ui/elevation"

const props = withDefaults(defineProps<{
  suggestion: string
  class?: HTMLAttributes["class"]
  /**
   * `chip` (default): pill. `card` ✦: a larger tile with a lead-in line, for the home state
   * (slot = description).
   */
  variant?: "chip" | "card" | NonNullable<ButtonVariants["variant"]>
  size?: ButtonVariants["size"]
  /** ✦ depth: sunken -1, flat 0, raised +1, floating +2 (follows the Button rules). */
  elevation?: Elevation
}>(), {
  variant: "chip",
  size: "sm",
  elevation: undefined,
})

const emit = defineEmits<{
  (e: "click", suggestion: string): void
}>()

const isCard = computed(() => props.variant === "card")
const buttonVariant = computed(() =>
  props.variant === "chip" || props.variant === "card" ? "outline" : props.variant)
</script>

<template>
  <Button
    data-slot="ai-suggestion"
    :data-variant="isCard ? 'card' : 'chip'"
    type="button"
    :variant="buttonVariant"
    :size="isCard ? undefined : size"
    :elevation="elevation"
    :class="cn(
      isCard
        ? 'h-auto min-w-44 flex-col items-start gap-1 rounded-xl px-4 py-3 text-start whitespace-normal'
        : 'rounded-full px-4',
      props.class,
    )"
    @click="emit('click', suggestion)"
  >
    <template v-if="isCard">
      <span class="text-[13.5px] font-medium">{{ suggestion }}</span>
      <span v-if="$slots.default" class="text-xs font-normal text-muted-foreground"><slot /></span>
    </template>
    <slot v-else>{{ suggestion }}</slot>
  </Button>
</template>
