/**
 * Shared WebGL2 capability detection and offscreen-pause visibility helpers.
 * Follows Modern Web Guidance (`efficient-background-processing`) by prioritizing
 * `contentvisibilityautostatechange` when available and falling back cleanly to
 * `IntersectionObserver` + `document.visibilitychange`.
 */

export function hasWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

interface ContentVisibilityAutoStateEvent extends Event {
  readonly skipped: boolean;
}

export function subscribeRenderVisibility(
  container: HTMLElement,
  onActiveChange: (isActive: boolean) => void
): () => void {
  let elementVisible = true;
  let tabVisible = typeof document !== "undefined" ? !document.hidden : true;

  const emit = () => {
    onActiveChange(elementVisible && tabVisible);
  };

  const handleTabVisibility = () => {
    tabVisible = !document.hidden;
    emit();
  };
  document.addEventListener("visibilitychange", handleTabVisibility);

  const supportsContentVisibility =
    typeof document !== "undefined" &&
    "contentVisibility" in document.documentElement.style;

  if (supportsContentVisibility) {
    const onAutoState = (event: Event) => {
      const cvEvent = event as ContentVisibilityAutoStateEvent;
      if (typeof cvEvent.skipped === "boolean") {
        elementVisible = !cvEvent.skipped;
        emit();
      }
    };
    container.addEventListener("contentvisibilityautostatechange", onAutoState);

    return () => {
      document.removeEventListener("visibilitychange", handleTabVisibility);
      container.removeEventListener("contentvisibilityautostatechange", onAutoState);
    };
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === container) {
          elementVisible = entry.isIntersecting;
          emit();
        }
      }
    },
    { rootMargin: "200px" }
  );
  observer.observe(container);

  return () => {
    document.removeEventListener("visibilitychange", handleTabVisibility);
    observer.disconnect();
  };
}
