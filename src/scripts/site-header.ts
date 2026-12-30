import gsap from "gsap";
import { getDictionary } from "../i18n";

let cleanupHeader: (() => void) | undefined;

function mountHeader() {
  cleanupHeader?.();

  const { nav } = getDictionary(document.documentElement.lang);
  const siteHeader = document.querySelector<HTMLElement>("#siteHeader");
  const toggle = siteHeader?.querySelector<HTMLButtonElement>(".hc-mobile-nav__toggle");
  const panel = siteHeader?.querySelector<HTMLElement>(".hc-mobile-nav__panel");
  const links = panel?.querySelectorAll<HTMLElement>(".hc-mobile-nav__links a");
  const panelFooter = panel?.querySelector<HTMLElement>(".hc-mobile-nav__footer");
  const panelItems = panelFooter
    ? [...Array.from(links ?? []), panelFooter]
    : Array.from(links ?? []);
  const panelFocusable = panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
  const notesMenu = siteHeader?.querySelector<HTMLDetailsElement>("[data-notes-mobile-menu]");
  const notesSummary = notesMenu?.querySelector<HTMLElement>(":scope > summary");
  const notesPanel = notesMenu?.querySelector<HTMLElement>(":scope > .hc-notes-mobile-menu__panel");
  const notesContent = notesPanel?.querySelectorAll<HTMLElement>(
    ".hc-notes-toc-label, .hc-notes-mobile-toc > li",
  );
  const notesChapters = notesPanel?.querySelectorAll<HTMLDetailsElement>(
    ".hc-notes-mobile-section",
  );
  if (!siteHeader || !toggle || !panel || !links) return;

  const controller = new AbortController();
  const { signal } = controller;
  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = reduceMotionQuery.matches;
  let isMounted = true;
  let isOpen = false;
  let isHeaderVisible = true;
  let notesClosePending = false;

  const hasNotesContent = Boolean(notesContent && notesContent.length > 0);
  const notesTimeline = notesPanel
    ? (() => {
        const tl = gsap
          .timeline({ paused: true, defaults: { ease: "power3.out" } })
          .to(notesPanel, {
            autoAlpha: 1,
            y: 0,
            duration: reduceMotion ? 0 : 0.32,
          });
        if (hasNotesContent && notesContent) {
          tl.to(
            notesContent,
            {
              y: 0,
              autoAlpha: 1,
              duration: reduceMotion ? 0 : 0.24,
              stagger: reduceMotion ? 0 : 0.03,
            },
            reduceMotion ? 0 : "-=0.14",
          );
        }
        return tl;
      })()
    : undefined;

  const resetNotesPanel = () => {
    if (!notesPanel) return;
    notesTimeline?.pause(0);
    gsap.set(notesPanel, { autoAlpha: 0, y: reduceMotion ? 0 : -12 });
    if (hasNotesContent && notesContent) {
      gsap.set(notesContent, { y: reduceMotion ? 0 : 10, autoAlpha: 0 });
    }
  };
  resetNotesPanel();

  const closeNotesMenu = (restoreFocus = false, afterClose?: () => void, immediate = false) => {
    if (!notesMenu?.open) {
      document.documentElement.classList.remove("hc-notes-menu-open");
      notesSummary?.setAttribute("aria-label", nav.contentsOpen);
      resetNotesPanel();
      afterClose?.();
      return;
    }
    notesClosePending = true;
    const finishClose = () => {
      notesClosePending = false;
      notesMenu.open = false;
      document.documentElement.classList.remove("hc-notes-menu-open");
      notesSummary?.setAttribute("aria-label", nav.contentsOpen);
      resetNotesPanel();
      if (restoreFocus) notesSummary?.focus({ preventScroll: true });
      afterClose?.();
    };
    if (immediate || reduceMotion || !notesTimeline || notesTimeline.progress() === 0) {
      finishClose();
      return;
    }
    notesTimeline.eventCallback("onReverseComplete", finishClose);
    notesTimeline.reverse();
  };

  const openNotesMenu = () => {
    if (!notesMenu?.open || !notesPanel || !notesTimeline) return;
    document.documentElement.classList.add("hc-notes-menu-open");
    notesTimeline.eventCallback("onReverseComplete", null);
    notesTimeline.play(0);
  };
  let lastScrollY = Math.max(0, window.scrollY);

  const setHeaderVisible = (visible: boolean) => {
    if (visible === isHeaderVisible) return;
    isHeaderVisible = visible;
    gsap.to(siteHeader, {
      yPercent: visible ? 0 : -115,
      autoAlpha: visible ? 1 : 0,
      duration: reduceMotion ? 0 : visible ? 0.42 : 0.3,
      ease: visible ? "power3.out" : "power2.in",
      overwrite: true,
    });
  };

  const updateHeaderVisibility = () => {
    if (isOpen || siteHeader.contains(document.activeElement)) return;
    const currentScrollY = Math.max(0, window.scrollY);
    const scrollDelta = currentScrollY - lastScrollY;
    if (currentScrollY <= 32 || scrollDelta < -4) setHeaderVisible(true);
    else if (currentScrollY > 140 && scrollDelta > 4) setHeaderVisible(false);
    lastScrollY = currentScrollY;
  };

  gsap.set(panel, { autoAlpha: 0, clipPath: "inset(0 0 100% 0)" });
  if (panelItems.length) {
    gsap.set(panelItems, { y: reduceMotion ? 0 : 20, autoAlpha: 0 });
  }

  const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" } });
  timeline.to(panel, {
    autoAlpha: 1,
    clipPath: "inset(0 0 0% 0)",
    duration: reduceMotion ? 0 : 0.32,
  });
  if (panelItems.length) {
    timeline.to(
      panelItems,
      {
        y: 0,
        autoAlpha: 1,
        stagger: reduceMotion ? 0 : 0.035,
        duration: reduceMotion ? 0 : 0.24,
        ease: "power3.out",
      },
      reduceMotion ? 0 : "-=0.14",
    );
  }

  const setOpenState = (open: boolean, restoreFocus = true, afterClose?: () => void) => {
    if (open && notesMenu?.open) {
      closeNotesMenu(false, () => setOpenState(open, restoreFocus, afterClose));
      return;
    }
    isOpen = open;
    if (open) setHeaderVisible(true);
    if (!open && panel.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? nav.closeNav : nav.open);
    panel.setAttribute("aria-hidden", String(!open));
    toggle.classList.toggle("is-open", open);
    siteHeader.classList.toggle("is-menu-open", open);
    document.documentElement.classList.toggle("hc-nav-open", open);

    if (open) {
      timeline.eventCallback("onReverseComplete", null);
      panel.removeAttribute("inert");
      if (reduceMotion) {
        timeline.progress(1).pause();
        links[0]?.focus({ preventScroll: true });
      } else {
        timeline.eventCallback("onComplete", () => links[0]?.focus({ preventScroll: true }));
        timeline.play();
      }
    } else {
      timeline.eventCallback("onComplete", null);
      const finishClose = () => {
        panel.setAttribute("inert", "");
        if (restoreFocus) toggle.focus();
        afterClose?.();
      };
      if (reduceMotion || timeline.progress() === 0) {
        timeline.pause(0);
        gsap.set(panel, { autoAlpha: 0, clipPath: "inset(0 0 100% 0)" });
        if (panelItems.length) gsap.set(panelItems, { y: 0, autoAlpha: 0 });
        finishClose();
      } else {
        timeline.eventCallback("onReverseComplete", finishClose);
        timeline.reverse();
      }
    }
  };

  panel.setAttribute("inert", "");
  toggle.addEventListener("click", () => setOpenState(!isOpen), { signal });
  notesMenu?.addEventListener(
    "toggle",
    () => {
      if (!notesMenu.open && notesClosePending) return;
      notesSummary?.setAttribute(
        "aria-label",
        notesMenu.open ? nav.contentsClose : nav.contentsOpen,
      );
      if (notesMenu.open) {
        if (isOpen) setOpenState(false, false, openNotesMenu);
        else openNotesMenu();
      } else {
        closeNotesMenu();
      }
    },
    { signal },
  );
  const chapterTweens = new Map<HTMLDetailsElement, gsap.core.Tween>();
  let activeChapter: HTMLDetailsElement | null | undefined = Array.from(notesChapters ?? []).find(
    (chapter) => chapter.open,
  );
  let requestedChapter: HTMLDetailsElement | null | undefined;

  const clearChapterAnimation = (chapter: HTMLDetailsElement) => {
    const content = chapter.querySelector<HTMLElement>(":scope > ol");
    chapterTweens.get(chapter)?.kill();
    chapterTweens.delete(chapter);
    if (content) gsap.set(content, { clearProps: "height,opacity,transform,visibility" });
    chapter.classList.remove("is-closing");
  };

  const resetChapters = () => {
    requestedChapter = undefined;
    notesChapters?.forEach((chapter, index) => {
      clearChapterAnimation(chapter);
      chapter.open = index === 0;
    });
    activeChapter = Array.from(notesChapters ?? []).find((chapter) => chapter.open);
  };

  const closeChapter = (chapter: HTMLDetailsElement, afterClose?: () => void) => {
    const content = chapter.querySelector<HTMLElement>(":scope > ol");
    if (!content || !chapter.open) {
      clearChapterAnimation(chapter);
      chapter.open = false;
      if (activeChapter === chapter) activeChapter = undefined;
      afterClose?.();
      return;
    }
    chapterTweens.get(chapter)?.kill();
    chapter.classList.add("is-closing");
    if (reduceMotion) {
      clearChapterAnimation(chapter);
      chapter.open = false;
      if (activeChapter === chapter) activeChapter = undefined;
      afterClose?.();
      return;
    }
    const tween = gsap.to(content, {
      height: 0,
      autoAlpha: 0,
      y: -8,
      duration: 0.24,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        clearChapterAnimation(chapter);
        chapter.open = false;
        if (activeChapter === chapter) activeChapter = undefined;
        afterClose?.();
      },
    });
    chapterTweens.set(chapter, tween);
  };

  const openChapter = (chapter: HTMLDetailsElement) => {
    const content = chapter.querySelector<HTMLElement>(":scope > ol");
    if (!content) return;
    chapter.open = true;
    chapter.classList.remove("is-closing");
    activeChapter = chapter;
    requestedChapter = undefined;
    if (reduceMotion) {
      clearChapterAnimation(chapter);
      return;
    }
    gsap.set(content, { height: 0, autoAlpha: 0, y: -8 });
    const tween = gsap.to(content, {
      height: "auto",
      autoAlpha: 1,
      y: 0,
      duration: 0.3,
      ease: "power3.out",
      overwrite: true,
      onComplete: () => clearChapterAnimation(chapter),
    });
    chapterTweens.set(chapter, tween);
  };

  const selectChapter = (chapter: HTMLDetailsElement) => {
    requestedChapter = chapter.open && activeChapter === chapter ? null : chapter;
    if (activeChapter && activeChapter !== requestedChapter) {
      closeChapter(activeChapter, () => {
        const next = requestedChapter;
        requestedChapter = undefined;
        if (next && isMounted) openChapter(next);
      });
      return;
    }
    if (requestedChapter) openChapter(requestedChapter);
    else if (activeChapter) closeChapter(activeChapter);
  };

  notesChapters?.forEach((chapter) => {
    chapter.querySelector(":scope > summary")?.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        selectChapter(chapter);
      },
      { signal },
    );
  });

  reduceMotionQuery.addEventListener(
    "change",
    (event) => {
      reduceMotion = event.matches;
      if (reduceMotion) {
        const chapterToKeep = requestedChapter === undefined ? activeChapter : requestedChapter;
        notesChapters?.forEach(clearChapterAnimation);
        notesChapters?.forEach((chapter) => {
          chapter.open = chapter === chapterToKeep;
        });
        activeChapter = chapterToKeep;
        requestedChapter = undefined;
      } else {
        notesChapters?.forEach(clearChapterAnimation);
      }
    },
    { signal },
  );
  notesSummary?.addEventListener(
    "click",
    (event) => {
      if (isOpen) {
        event.preventDefault();
        setOpenState(false, false, () => {
          if (!notesMenu) return;
          notesMenu.open = true;
        });
      } else if (notesMenu?.open) {
        event.preventDefault();
        closeNotesMenu(true);
      }
    },
    { signal },
  );
  notesMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeNotesMenu(), { signal });
  });
  panel.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element).closest("a")) setOpenState(false, false);
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && notesMenu?.open) {
        event.preventDefault();
        closeNotesMenu(true);
        return;
      }
      if (!isOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenState(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [toggle, ...Array.from(panelFocusable ?? links)].filter(
        (item) => !item.hasAttribute("disabled"),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    { signal },
  );

  window.addEventListener("scroll", updateHeaderVisibility, { passive: true, signal });
  siteHeader.addEventListener("focusin", () => setHeaderVisible(true), { signal });
  updateHeaderVisibility();
  window.addEventListener(
    "resize",
    () => {
      if (window.innerWidth >= 1024) {
        if (isOpen) setOpenState(false, false);
        closeNotesMenu(false, undefined, true);
        resetChapters();
      }
    },
    { passive: true, signal },
  );

  cleanupHeader = () => {
    isMounted = false;
    controller.abort();
    timeline.kill();
    notesTimeline?.kill();
    chapterTweens.forEach((tween) => tween.kill());
    notesChapters?.forEach((chapter) => clearChapterAnimation(chapter));
    document.documentElement.classList.remove("hc-nav-open");
    document.documentElement.classList.remove("hc-notes-menu-open");
  };
}

document.addEventListener("astro:before-swap", () => cleanupHeader?.());
document.addEventListener("astro:page-load", mountHeader);
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", mountHeader, { once: true });
else mountHeader();
