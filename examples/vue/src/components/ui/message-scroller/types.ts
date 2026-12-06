// -----------------------------------------------------------------------------
// Public types
// -----------------------------------------------------------------------------

export type MessageScrollerDefaultScrollPosition =
    | "start"
    | "end"
    | "last-anchor";
export type MessageScrollerButtonDirection = "start" | "end";
export type MessageScrollerScrollAlign = "start" | "center" | "end" | "nearest";

export interface MessageScrollerScrollOptions {
    align?: MessageScrollerScrollAlign;
    behavior?: ScrollBehavior;
    scrollMargin?: number;
}

export interface MessageScrollerScrollable {
    start: boolean;
    end: boolean;
}

export interface MessageScrollerVisibilityState {
    currentAnchorId: string | null;
    visibleMessageIds: string[];
}

export interface MessageScrollerProviderProps {
    autoScroll?: boolean;
    defaultScrollPosition?: MessageScrollerDefaultScrollPosition;
    scrollEdgeThreshold?: number;
    scrollPreviousItemPeek?: number;
    scrollMargin?: number;
}

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

export const DEFAULT_SCROLL_EDGE_THRESHOLD = 8;
export const DEFAULT_SCROLL_PREVIOUS_ITEM_PEEK = 64;
export const DEFAULT_SCROLL_MARGIN = 0;
export const SCROLL_EPSILON = 0.5;
export const AUTOSCROLLING_TIMEOUT = 180;

export const SCROLL_KEYS = new Set([
    "ArrowDown",
    "ArrowUp",
    "End",
    "Home",
    "PageDown",
    "PageUp",
    " ",
]);

export const EMPTY_SCROLLABLE: MessageScrollerScrollable = {
    start: false,
    end: false,
};
export const EMPTY_VISIBLE_IDS: string[] = [];
export const EMPTY_VISIBILITY: MessageScrollerVisibilityState = {
    currentAnchorId: null,
    visibleMessageIds: EMPTY_VISIBLE_IDS,
};

export type Mode =
    | "following-bottom"
    | "free-scrolling"
    | "anchored-to-message"
    | "settling-jump";

export interface PrependRestore {
    element: HTMLElement;
    viewportTop: number;
}

export interface PendingScrollToMessage {
    messageId: string;
    options?: MessageScrollerScrollOptions;
}
