<script setup lang="ts">
import type { SelectValueProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { SelectValue } from "reka-ui"
import { cn } from "@/registry/edmi/lib/utils"

const props = defineProps<SelectValueProps & { class?: HTMLAttributes["class"] }>()

const delegatedProps = reactiveOmit(props, "class")
</script>

<template>
  <SelectValue
    data-slot="select-value"
    v-bind="delegatedProps"
    :class="cn('flex flex-1 text-start', props.class)"
  >
    <slot />
  </SelectValue>
</template>
