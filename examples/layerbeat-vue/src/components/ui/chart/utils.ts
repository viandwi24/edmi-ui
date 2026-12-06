import { isClient } from "@vueuse/core";
import { h, render } from "vue";
import type { ChartConfig } from ".";

// Cache-key namespace per call. NOT Vue's useId(): this runs on the client only, and consuming an id there
// shifts every later useId() (chart ids) away from the server render, causing hydration mismatches.
let nextCacheId = 0;

// Simple cache using a Map to store serialized object keys
const cache = new Map<string, string>();

// Convert object to a consistent string key
function serializeKey(key: Record<string, unknown>): string {
    return JSON.stringify(key, Object.keys(key).sort());
}

interface Constructor<P = unknown> {
    __isFragment?: never;
    __isTeleport?: never;
    __isSuspense?: never;
    new (
        ...args: never[]
    ): {
        $props: P;
    };
}

export function componentToString<P>(
    config: ChartConfig,
    component: Constructor<P>,
    props?: P,
) {
    if (!isClient) return;

    const id = `ct-${nextCacheId++}`;

    // https://unovis.dev/docs/auxiliary/Crosshair#component-props
    return (_data: Record<string, unknown>, x: number | Date) => {
        const data = ("data" in _data ? _data.data : _data) as Record<
            string,
            unknown
        >;
        const serializedKey = `${id}-${serializeKey(data)}`;
        const cachedContent = cache.get(serializedKey);
        if (cachedContent) return cachedContent;

        const vnode = h<unknown>(component, { ...props, payload: data, config, x });
        const div = document.createElement("div");
        render(vnode, div);
        cache.set(serializedKey, div.innerHTML);
        return div.innerHTML;
    };
}
