import type { ComputedRef, InjectionKey, Ref, ShallowRef } from "vue";
import {
    computed,
    getCurrentScope,
    inject,
    onMounted,
    onScopeDispose,
    provide,
    shallowRef,
    watch,
} from "vue";
import {
    computeScrollable,
    computeScrollTopForElement,
    computeSpacerHeight,
    computeVisibility,
    findFirstAnchorFrom,
    findFirstUnhandledAnchor,
    findFirstVisibleMessage,
    findLastAnchor,
    getElementOffsetTop,
    getMessageChildren,
    getRelativeTop,
    getRowGap,
    hasMultipleAnchorsFrom,
    maxScrollTop,
    measureContentHeight,
    scrollableEqual,
    visibilityEqual,
} from "./scroll-math";
import type {
    MessageScrollerButtonDirection,
    MessageScrollerDefaultScrollPosition,
    MessageScrollerProviderProps,
    MessageScrollerScrollAlign,
    MessageScrollerScrollable,
    MessageScrollerScrollOptions,
    MessageScrollerVisibilityState,
    Mode,
    PendingScrollToMessage,
    PrependRestore,
} from "./types";
import {
    AUTOSCROLLING_TIMEOUT,
    DEFAULT_SCROLL_EDGE_THRESHOLD,
    DEFAULT_SCROLL_MARGIN,
    DEFAULT_SCROLL_PREVIOUS_ITEM_PEEK,
    EMPTY_SCROLLABLE,
    EMPTY_VISIBILITY,
    SCROLL_EPSILON,
    SCROLL_KEYS,
} from "./types";

// -----------------------------------------------------------------------------
// Engine
// -----------------------------------------------------------------------------

export interface MessageScrollerContext {
    autoscrolling: Readonly<ShallowRef<boolean>>;
    scrollable: Readonly<ShallowRef<MessageScrollerScrollable>>;
    scrollableAttr: ComputedRef<string | undefined>;
    visibility: Readonly<ShallowRef<MessageScrollerVisibilityState>>;
    acquireVisibility: () => void;
    releaseVisibility: () => void;
    handleContentChange: () => void;
    handleResize: () => void;
    scrollToEnd: (options?: { behavior?: ScrollBehavior }) => boolean;
    scrollToMessage: (
        messageId: string,
        options?: MessageScrollerScrollOptions,
    ) => boolean;
    scrollToStart: (options?: { behavior?: ScrollBehavior }) => boolean;
    setContentElement: (element: HTMLElement | null) => void;
    setSpacerElement: (element: HTMLElement | null) => void;
    setViewportElement: (element: HTMLElement | null) => void;
    setPreserveScrollOnPrepend: (value: boolean) => void;
    syncAfterScroll: () => void;
    userScrollIntent: () => void;
}

export type RegisterMessage = (
    messageId: string,
    element: HTMLElement | null,
    previousElement: HTMLElement | null,
) => void;

const CONTEXT_KEY: InjectionKey<MessageScrollerContext> = Symbol(
    "MessageScrollerContext",
);
const REGISTER_KEY: InjectionKey<RegisterMessage> = Symbol(
    "MessageScrollerRegister",
);

function createEngine(props: MessageScrollerProviderProps) {
    const autoScroll = () => props.autoScroll ?? false;
    const defaultScrollPosition = () => props.defaultScrollPosition ?? "end";
    const scrollEdgeThreshold = () =>
        props.scrollEdgeThreshold ?? DEFAULT_SCROLL_EDGE_THRESHOLD;
    const scrollPreviousItemPeek = () =>
        props.scrollPreviousItemPeek ?? DEFAULT_SCROLL_PREVIOUS_ITEM_PEEK;
    const scrollMargin = () => props.scrollMargin ?? DEFAULT_SCROLL_MARGIN;

    let viewport: HTMLElement | null = null;
    let content: HTMLElement | null = null;
    let spacer: HTMLElement | null = null;
    let spacerGap = 0;
    let spacerHeight = 0;
    let mode: Mode = autoScroll() ? "following-bottom" : "free-scrolling";
    let streamingTurn: HTMLElement | null = null;
    let firstItem: HTMLElement | null = null;
    let itemCount = 0;
    let lastScrollTop = 0;
    let defaultScrollPositionApplied = false;
    let preserveScrollOnPrepend = true;
    let prependRestore: PrependRestore | null = null;
    let pendingScrollToMessage: PendingScrollToMessage | null = null;
    let stateFrame: number | null = null;
    let visibilityFrame: number | null = null;
    let pendingScrollFrame: number | null = null;
    let autoscrollingTimeout: number | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    let visibilityConsumers = 0;
    const messageElements = new Map<string, HTMLElement>();
    const visibleMessageIds = new Set<string>();
    const handledScrollAnchors = new WeakSet<HTMLElement>();

    const autoscrolling = shallowRef(false);
    const scrollable = shallowRef<MessageScrollerScrollable>(EMPTY_SCROLLABLE);
    const visibility =
        shallowRef<MessageScrollerVisibilityState>(EMPTY_VISIBILITY);
    const scrollableAttr = computed(() => {
        const attr = [
            scrollable.value.start && "start",
            scrollable.value.end && "end",
        ]
            .filter(Boolean)
            .join(" ");
        return attr || undefined;
    });

    // --- scroll-state commit / visibility scheduling ---------------------------

    function updateModeFromScroll(next: MessageScrollerScrollable) {
        const scrollTop = viewport?.scrollTop ?? 0;
        const scrolledUp = scrollTop < lastScrollTop - SCROLL_EPSILON;
        lastScrollTop = scrollTop;
        if (
            autoScroll() &&
            !next.end &&
            mode !== "settling-jump" &&
            mode !== "anchored-to-message"
        ) {
            mode = "following-bottom";
        } else if (
            mode === "following-bottom" &&
            next.end &&
            scrolledUp &&
            !autoscrolling.value
        ) {
            mode = "free-scrolling";
        }
    }

    function commitScrollState() {
        const measured = computeScrollable({
            content,
            scrollEdgeThreshold: scrollEdgeThreshold(),
            spacer,
            viewport,
        });
        updateModeFromScroll(measured);
        const next =
            mode === "following-bottom" ? { ...measured, end: false } : measured;
        if (!scrollableEqual(scrollable.value, next)) scrollable.value = next;
    }

    function scheduleStateCommit() {
        if (stateFrame === null) {
            stateFrame = window.requestAnimationFrame(() => {
                stateFrame = null;
                commitScrollState();
            });
        }
    }

    function scheduleVisibilitySync() {
        if (visibilityConsumers === 0) return;
        if (visibilityFrame === null) {
            visibilityFrame = window.requestAnimationFrame(() => {
                visibilityFrame = null;
                if (visibilityConsumers > 0) {
                    const next = computeVisibility({
                        content,
                        scrollMargin: scrollMargin(),
                        scrollPreviousItemPeek: scrollPreviousItemPeek(),
                        spacer,
                        viewport,
                        visibleMessageIds,
                    });
                    if (!visibilityEqual(visibility.value, next)) visibility.value = next;
                }
            });
        }
    }

    // --- imperative scroll primitives ------------------------------------------

    function setAutoscrolling(active: boolean) {
        if (autoscrollingTimeout !== null) {
            window.clearTimeout(autoscrollingTimeout);
            autoscrollingTimeout = null;
        }
        if (autoscrolling.value !== active) {
            autoscrolling.value = active;
            commitScrollState();
        }
        if (active) {
            autoscrollingTimeout = window.setTimeout(() => {
                autoscrollingTimeout = null;
                autoscrolling.value = false;
                commitScrollState();
            }, AUTOSCROLLING_TIMEOUT);
        }
    }

    function setSpacerHeight(height: number) {
        if (!spacer) return;
        const next = Math.max(0, Math.ceil(height));
        if (spacerHeight !== next) {
            spacerHeight = next;
            spacer.hidden = next === 0;
            spacer.style.height = `${next}px`;
            spacer.style.marginTop = next > 0 ? `${-spacerGap}px` : "";
        }
    }

    function scrollTo(
        top: number,
        {
            behavior = "auto",
            autoscrolling: isAutoscrolling = false,
        }: { behavior?: ScrollBehavior; autoscrolling?: boolean } = {},
    ) {
        if (!viewport) return;
        const target = Math.max(0, top);
        if (Math.abs(viewport.scrollTop - target) <= SCROLL_EPSILON) {
            viewport.scrollTop = target;
            commitScrollState();
            return;
        }
        if (isAutoscrolling) setAutoscrolling(true);
        viewport.scrollTo({
            top: target,
            // Smooth scrolling is skipped for visitors who prefer reduced motion.
            behavior:
                behavior === "smooth" &&
                window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
                    ? "auto"
                    : behavior,
        });
        scheduleStateCommit();
    }

    function scrollToStart({
        behavior = "auto",
    }: {
        behavior?: ScrollBehavior;
    } = {}): boolean {
        if (!viewport) return false;
        setSpacerHeight(0);
        streamingTurn = null;
        mode = "free-scrolling";
        scrollTo(0, { behavior });
        scheduleVisibilitySync();
        return true;
    }

    function scrollToEnd({
        behavior = "auto",
    }: {
        behavior?: ScrollBehavior;
    } = {}): boolean {
        if (!viewport) return false;
        setSpacerHeight(0);
        streamingTurn = null;
        mode = autoScroll() ? "following-bottom" : "free-scrolling";
        scrollTo(maxScrollTop(viewport), { autoscrolling: true, behavior });
        scheduleVisibilitySync();
        return true;
    }

    function scrollToElement(
        element: HTMLElement,
        {
            align = "start",
            behavior = "auto",
            scrollMargin: margin = scrollMargin(),
        }: MessageScrollerScrollOptions = {},
        { keepPreviousPeek = false }: { keepPreviousPeek?: boolean } = {},
    ): boolean {
        if (!content || !viewport || !content.contains(element)) return false;
        const targetScrollTop = computeScrollTopForElement({
            align,
            element,
            scrollMargin: keepPreviousPeek
                ? margin + scrollPreviousItemPeek()
                : margin,
            spacer,
            viewport,
        });
        setSpacerHeight(
            computeSpacerHeight({
                content,
                scrollTop: targetScrollTop,
                spacer,
                viewport,
            }),
        );
        prependRestore = {
            element,
            viewportTop: getRelativeTop(element, viewport),
        };
        mode = keepPreviousPeek ? "anchored-to-message" : "settling-jump";
        streamingTurn = keepPreviousPeek ? element : null;
        scrollTo(targetScrollTop, { behavior });
        scheduleVisibilitySync();
        return true;
    }

    function reanchorToAnchoredMessage(): boolean {
        if (!streamingTurn?.isConnected || mode !== "anchored-to-message")
            return false;
        return scrollToElement(
            streamingTurn,
            { align: "start" },
            { keepPreviousPeek: true },
        );
    }

    function scrollToMessage(
        messageId: string,
        options?: MessageScrollerScrollOptions,
    ): boolean {
        const element = messageElements.get(messageId);
        if (element) {
            defaultScrollPositionApplied = true;
            if (scrollToElement(element, options)) {
                pendingScrollToMessage = null;
                return true;
            }
            pendingScrollToMessage = { messageId, options };
            return true;
        }
        if (itemCount === 0) {
            pendingScrollToMessage = { messageId, options };
            defaultScrollPositionApplied = true;
            return true;
        }
        return false;
    }

    function flushPendingScrollToMessage(): boolean {
        if (!pendingScrollToMessage) return false;
        const element = messageElements.get(pendingScrollToMessage.messageId);
        if (!element || !scrollToElement(element, pendingScrollToMessage.options))
            return false;
        pendingScrollToMessage = null;
        defaultScrollPositionApplied = true;
        return true;
    }

    // --- prepend preservation --------------------------------------------------

    function applyPrependRestore(): boolean {
        if (!prependRestore || !viewport || !prependRestore.element.isConnected)
            return false;
        const delta =
            getRelativeTop(prependRestore.element, viewport) -
            prependRestore.viewportTop;
        if (Math.abs(delta) <= SCROLL_EPSILON) return false;
        viewport.scrollTop += delta;
        prependRestore.viewportTop = getRelativeTop(
            prependRestore.element,
            viewport,
        );
        scheduleStateCommit();
        scheduleVisibilitySync();
        return true;
    }

    function capturePrependAnchor() {
        if (!content || !viewport) {
            prependRestore = null;
            return;
        }
        const element = findFirstVisibleMessage({ content, spacer, viewport });
        prependRestore = element
            ? { element, viewportTop: getRelativeTop(element, viewport) }
            : null;
    }

    function schedulePrependFlush() {
        if (pendingScrollFrame === null) {
            pendingScrollFrame = window.requestAnimationFrame(() => {
                pendingScrollFrame = null;
                if (flushPendingScrollToMessage()) capturePrependAnchor();
            });
        }
    }

    // --- default scroll position -----------------------------------------------

    function applyDefaultScrollPosition(): boolean {
        if (defaultScrollPositionApplied || itemCount === 0) return false;
        const position = defaultScrollPosition();
        let applied = false;
        if (position === "last-anchor") {
            const lastAnchor =
                content && viewport
                    ? findLastAnchor(getMessageChildren(content, spacer))
                    : null;
            if (!content || !viewport || !lastAnchor) {
                applied = scrollToEnd({ behavior: "auto" });
            } else {
                const anchorOffset = getElementOffsetTop(lastAnchor, viewport);
                const contentHeight = measureContentHeight({
                    content,
                    spacer,
                    viewport,
                });
                applied =
                    contentHeight - anchorOffset <= viewport.clientHeight
                        ? scrollToEnd({ behavior: "auto" })
                        : scrollToElement(
                                lastAnchor,
                                { align: "start" },
                                { keepPreviousPeek: true },
                            );
            }
        } else {
            applied =
                position === "end"
                    ? scrollToEnd({ behavior: "auto" })
                    : scrollToStart({ behavior: "auto" });
        }
        if (applied) {
            defaultScrollPositionApplied = true;
            return true;
        }
        return false;
    }

    // --- content / resize handling ---------------------------------------------

    function applyContentChange(
        children: HTMLElement[],
        previousCount: number,
        previousFirst: HTMLElement | null,
    ) {
        if (flushPendingScrollToMessage()) return;
        if (previousCount === 0) {
            if (
                applyDefaultScrollPosition() ||
                (children.length > 0 &&
                    autoScroll() &&
                    scrollToEnd({ behavior: "auto" }))
            ) {
                return;
            }
            commitScrollState();
            scheduleVisibilitySync();
            return;
        }
        const previousIndex = previousFirst ? children.indexOf(previousFirst) : -1;
        if (preserveScrollOnPrepend && previousIndex > 0) {
            applyPrependRestore();
            return;
        }
        if (children.length > previousCount) {
            const anchor = findFirstAnchorFrom(children, previousCount);
            if (anchor) {
                if (
                    autoScroll() &&
                    mode === "following-bottom" &&
                    hasMultipleAnchorsFrom(children, previousCount)
                ) {
                    scrollToEnd({ behavior: "auto" });
                    return;
                }
                scrollToElement(anchor, { align: "start" }, { keepPreviousPeek: true });
                handledScrollAnchors.add(anchor);
                return;
            }
        }
        if (children.length === previousCount) {
            const anchor = findFirstUnhandledAnchor(children, handledScrollAnchors);
            if (anchor) {
                scrollToElement(anchor, { align: "start" }, { keepPreviousPeek: true });
                handledScrollAnchors.add(anchor);
                return;
            }
        }
        if (mode === "following-bottom" && autoScroll()) {
            scrollToEnd({ behavior: "auto" });
        } else {
            commitScrollState();
            scheduleVisibilitySync();
        }
    }

    function handleContentChange() {
        if (!content) return;
        const children = getMessageChildren(content, spacer);
        const previousCount = itemCount;
        const previousFirst = firstItem;
        itemCount = children.length;
        firstItem = children[0] ?? null;

        applyContentChange(children, previousCount, previousFirst);
        capturePrependAnchor();
    }

    function handleResize() {
        if (mode === "following-bottom" && autoScroll()) {
            scrollToEnd({ behavior: "auto" });
            return;
        }
        const previousSpacerHeight = spacerHeight;
        if (reanchorToAnchoredMessage()) {
            // The reply streaming below the anchor consumes the tail spacer as it
            // grows. Once the last of it is gone the reply has filled the viewport
            // and the reader is genuinely at the live edge, so autoScroll hands off
            // from the anchor hold to following the bottom. Requiring the >0 → 0
            // transition keeps a turn taller than the viewport (placed with no
            // spacer) held instead of yanked to the end.
            if (autoScroll() && previousSpacerHeight > 0 && spacerHeight === 0)
                scrollToEnd({ behavior: "auto" });
            return;
        }
        scheduleStateCommit();
        scheduleVisibilitySync();
    }

    // --- visibility observation ------------------------------------------------

    function observeVisibility() {
        if (!viewport || visibilityConsumers === 0) return;
        if (typeof IntersectionObserver === "undefined") {
            scheduleVisibilitySync();
            return;
        }
        if (!visibilityObserver) {
            visibilityObserver = new IntersectionObserver(
                (entries) => {
                    for (const entry of entries) {
                        const messageId = (entry.target as HTMLElement).dataset.messageId;
                        if (!messageId) continue;
                        if (entry.isIntersecting) visibleMessageIds.add(messageId);
                        else visibleMessageIds.delete(messageId);
                    }
                    scheduleVisibilitySync();
                },
                {
                    root: viewport,
                    rootMargin: `${-(scrollMargin() + scrollPreviousItemPeek())}px 0px 0px 0px`,
                    threshold: [0, 0.01, 0.5, 1],
                },
            );
        }
        messageElements.forEach((element) => {
            visibilityObserver?.observe(element);
        });
        scheduleVisibilitySync();
    }

    function unobserveVisibility() {
        if (visibilityFrame !== null) {
            window.cancelAnimationFrame(visibilityFrame);
            visibilityFrame = null;
        }
        visibilityObserver?.disconnect();
        visibilityObserver = null;
        visibleMessageIds.clear();
        if (!visibilityEqual(visibility.value, EMPTY_VISIBILITY))
            visibility.value = EMPTY_VISIBILITY;
    }

    function acquireVisibility() {
        visibilityConsumers += 1;
        if (visibilityConsumers === 1) observeVisibility();
    }

    function releaseVisibility() {
        visibilityConsumers -= 1;
        if (visibilityConsumers === 0) unobserveVisibility();
    }

    const registerMessage: RegisterMessage = (
        messageId,
        element,
        previousElement,
    ) => {
        if (element) {
            messageElements.set(messageId, element);
            visibilityObserver?.observe(element);
            scheduleVisibilitySync();
            if (pendingScrollToMessage?.messageId === messageId)
                schedulePrependFlush();
            return;
        }
        if (previousElement && messageElements.get(messageId) === previousElement) {
            messageElements.delete(messageId);
            visibleMessageIds.delete(messageId);
            visibilityObserver?.unobserve(previousElement);
            scheduleVisibilitySync();
        }
    };

    // --- user intent + element setters -----------------------------------------

    function userScrollIntent() {
        if (
            mode === "following-bottom" ||
            mode === "anchored-to-message" ||
            mode === "settling-jump"
        ) {
            streamingTurn = null;
            mode = "free-scrolling";
        }
    }

    function setViewportElement(element: HTMLElement | null) {
        viewport = element;
        // A visibility consumer may have subscribed before the viewport mounted,
        // in which case observeVisibility() bailed out. Retry now it exists.
        if (element) observeVisibility();
    }

    function setContentElement(element: HTMLElement | null) {
        content = element;
    }

    function setSpacerElement(element: HTMLElement | null) {
        spacer = element;
        spacerGap = getRowGap(element?.parentElement ?? null);
    }

    function setPreserveScrollOnPrepend(value: boolean) {
        preserveScrollOnPrepend = value;
    }

    function syncAfterScroll() {
        commitScrollState();
        scheduleVisibilitySync();
        capturePrependAnchor();
    }

    function onAutoScrollChange() {
        if (autoScroll() && mode === "following-bottom" && itemCount > 0) {
            scrollToEnd({ behavior: "auto" });
            return;
        }
        commitScrollState();
    }

    function destroy() {
        if (stateFrame !== null) {
            window.cancelAnimationFrame(stateFrame);
            stateFrame = null;
        }
        if (visibilityFrame !== null) {
            window.cancelAnimationFrame(visibilityFrame);
            visibilityFrame = null;
        }
        if (autoscrollingTimeout !== null) {
            window.clearTimeout(autoscrollingTimeout);
            autoscrollingTimeout = null;
        }
        if (pendingScrollFrame !== null) {
            window.cancelAnimationFrame(pendingScrollFrame);
            pendingScrollFrame = null;
        }
        visibilityObserver?.disconnect();
        visibilityObserver = null;
    }

    const context: MessageScrollerContext = {
        autoscrolling,
        scrollable,
        scrollableAttr,
        visibility,
        acquireVisibility,
        releaseVisibility,
        handleContentChange,
        handleResize,
        scrollToEnd,
        scrollToMessage,
        scrollToStart,
        setContentElement,
        setSpacerElement,
        setViewportElement,
        setPreserveScrollOnPrepend,
        syncAfterScroll,
        userScrollIntent,
    };

    return {
        context,
        registerMessage,
        applyDefaultScrollPosition,
        onAutoScrollChange,
        destroy,
    };
}

// -----------------------------------------------------------------------------
// Provider wiring (provide/inject)
// -----------------------------------------------------------------------------

export function provideMessageScroller(props: MessageScrollerProviderProps) {
    const engine = createEngine(props);
    provide(CONTEXT_KEY, engine.context);
    provide(REGISTER_KEY, engine.registerMessage);

    watch(
        () => props.autoScroll ?? false,
        () => engine.onAutoScrollChange(),
    );

    onMounted(() => {
        engine.applyDefaultScrollPosition();
        // The viewport element attaches in MessageScrollerViewport's onMounted,
        // after MessageScrollerContent ran its initial handleContentChange without
        // it. Re-sync now that every element is wired up.
        engine.context.syncAfterScroll();
    });

    onScopeDispose(() => engine.destroy());

    return engine;
}

export function useMessageScrollerContext(): MessageScrollerContext {
    const context = inject(CONTEXT_KEY, null);
    if (!context)
        throw new Error(
            "useMessageScroller must be used within a MessageScroller.",
        );
    return context;
}

export function useMessageScrollerRegister(): RegisterMessage {
    const register = inject(REGISTER_KEY, null);
    if (!register)
        throw new Error(
            "MessageScrollerItem must be used within a MessageScroller.",
        );
    return register;
}

// -----------------------------------------------------------------------------
// Public composables
// -----------------------------------------------------------------------------

export function useMessageScroller() {
    const { scrollToEnd, scrollToMessage, scrollToStart } =
        useMessageScrollerContext();
    return { scrollToEnd, scrollToMessage, scrollToStart };
}

export function useMessageScrollerScrollable(): Ref<MessageScrollerScrollable> {
    const { scrollable } = useMessageScrollerContext();
    return computed(() => scrollable.value);
}

export function useMessageScrollerVisibility(): Ref<MessageScrollerVisibilityState> {
    const { acquireVisibility, releaseVisibility, visibility } =
        useMessageScrollerContext();
    acquireVisibility();
    if (getCurrentScope()) onScopeDispose(releaseVisibility);
    return computed(() => visibility.value);
}

export type {
    MessageScrollerButtonDirection,
    MessageScrollerDefaultScrollPosition,
    MessageScrollerProviderProps,
    MessageScrollerScrollAlign,
    MessageScrollerScrollable,
    MessageScrollerScrollOptions,
    MessageScrollerVisibilityState,
};
export { SCROLL_KEYS };
