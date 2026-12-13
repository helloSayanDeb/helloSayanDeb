'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon } from './SiteIcons';

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  name: string;
  label: string;
  options: readonly CustomSelectOption[];
  value: string;
  onChange: (value: string) => void;
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

export function CustomSelect({
  name,
  label,
  options,
  value,
  onChange,
}: CustomSelectProps) {
  const uid = useId().replace(/:/g, '');
  const labelId = `sd-select-label-${uid}`;
  const valueId = `sd-select-value-${uid}`;
  const triggerId = `sd-select-trigger-${uid}`;
  const listboxId = `sd-select-listbox-${uid}`;
  const optionPrefix = `sd-select-opt-${uid}`;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const typeBufferRef = useRef('');
  const typeTimerRef = useRef<number | null>(null);

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const selectedOption = options[selectedIndex] ?? options[0];

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [menuCoords, setMenuCoords] = useState<MenuCoords | null>(null);

  const getScrollContainer = useCallback((el: HTMLElement | null): HTMLElement | null => {
    let cur = el?.parentElement ?? null;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const style = getComputedStyle(cur);
      if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }, []);

  const measureCoords = useCallback((): MenuCoords | null => {
    const trigger = triggerRef.current;
    if (!trigger) return null;
    const rect = trigger.getBoundingClientRect();
    const gap = 6;
    const viewportPad = 12;
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - viewportPad);
    const spaceAbove = Math.max(0, rect.top - viewportPad);
    const availBelow = Math.max(0, spaceBelow - gap);
    const availAbove = Math.max(0, spaceAbove - gap);
    const estHeight = Math.min(280, options.length * 42 + 12);
    const openUpward = spaceBelow < Math.min(estHeight, 170) && spaceAbove > spaceBelow;
    const width = Math.min(rect.width, Math.max(120, window.innerWidth - viewportPad * 2));
    const left = Math.max(viewportPad, Math.min(rect.left, window.innerWidth - viewportPad - width));

    if (openUpward) {
      return {
        bottom: window.innerHeight - rect.top + gap,
        left,
        width,
        maxHeight: Math.max(44, Math.min(280, availAbove)),
        placement: 'top',
      };
    }

    return {
      top: rect.bottom + gap,
      left,
      width,
      maxHeight: Math.max(44, Math.min(280, availBelow)),
      placement: 'bottom',
    };
  }, [options.length]);

  const scrollOptionIntoView = useCallback((idx: number) => {
    requestAnimationFrame(() => {
      const optEl = optionRefs.current[idx];
      optEl?.scrollIntoView({ block: 'nearest' });
    });
  }, []);

  const openMenu = useCallback(
    (initialIdx?: number) => {
      if (options.length === 0) return;
      triggerRef.current?.scrollIntoView({ block: 'nearest' });
      const coords = measureCoords();
      const targetIdx =
        typeof initialIdx === 'number'
          ? Math.min(options.length - 1, Math.max(0, initialIdx))
          : Math.max(
              0,
              options.findIndex((o) => o.value === value)
            );
      setMenuCoords(coords);
      setActiveIndex(targetIdx);
      setIsOpen(true);
      scrollOptionIntoView(targetIdx);
    },
    [measureCoords, options, scrollOptionIntoView, value]
  );

  const closeMenu = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const commitIndex = useCallback(
    (idx: number) => {
      const chosen = options[idx];
      if (!chosen) return;
      onChange(chosen.value);
      setActiveIndex(idx);
      closeMenu(true);
    },
    [closeMenu, onChange, options]
  );

  // Close automatically if ancestor <dialog> closes
  useEffect(() => {
    const dialog = containerRef.current?.closest('dialog');
    if (!dialog) return;
    const onDialogClose = () => setIsOpen(false);
    dialog.addEventListener('close', onDialogClose);
    return () => dialog.removeEventListener('close', onDialogClose);
  }, []);

  // Outside click, capture-phase Escape (so parent <dialog> stays open), and scroll/resize sync
  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !containerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const onDocKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        closeMenu(true);
      }
    };

    let raf = 0;
    const syncPosition = (e: Event) => {
      if (
        e.type === 'scroll' &&
        e.target instanceof Node &&
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const trigger = triggerRef.current;
        if (!trigger) return;
        const rect = trigger.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) {
          setIsOpen(false);
          return;
        }
        const scrollParent = getScrollContainer(trigger);
        if (scrollParent) {
          const parentRect = scrollParent.getBoundingClientRect();
          if (rect.bottom <= parentRect.top + 8 || rect.top >= parentRect.bottom - 8) {
            setIsOpen(false);
            return;
          }
        }
        const coords = measureCoords();
        if (coords) setMenuCoords(coords);
      });
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onDocKeyDown, true);
    window.addEventListener('resize', syncPosition, { passive: true });
    window.addEventListener('scroll', syncPosition, { capture: true, passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onDocKeyDown, true);
      window.removeEventListener('resize', syncPosition);
      window.removeEventListener('scroll', syncPosition, true);
    };
  }, [closeMenu, getScrollContainer, isOpen, measureCoords]);

  useEffect(() => {
    return () => {
      if (typeTimerRef.current !== null) {
        window.clearTimeout(typeTimerRef.current);
      }
    };
  }, []);

  const findTypeaheadMatch = (char: string, startFrom: number): number => {
    if (options.length === 0) return -1;
    if (typeTimerRef.current !== null) {
      window.clearTimeout(typeTimerRef.current);
    }
    const lower = char.toLowerCase();
    const nextBuffer = typeBufferRef.current + lower;
    typeBufferRef.current = nextBuffer;
    typeTimerRef.current = window.setTimeout(() => {
      typeBufferRef.current = '';
      typeTimerRef.current = null;
    }, 500);

    const search = (query: string, fromIdx: number) => {
      for (let offset = 0; offset < options.length; offset++) {
        const idx = (fromIdx + offset) % options.length;
        if (options[idx].label.toLowerCase().startsWith(query)) {
          return idx;
        }
      }
      return -1;
    };

    const multiMatch = search(nextBuffer, startFrom);
    if (multiMatch !== -1) return multiMatch;

    if (nextBuffer.length > 1) {
      typeBufferRef.current = lower;
      return search(lower, (startFrom + 1) % options.length);
    }
    return -1;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Tab') {
      if (isOpen) setIsOpen(false);
      return;
    }

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || (e.altKey && e.key === 'ArrowDown')) {
        e.preventDefault();
        openMenu(selectedIndex);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        openMenu(selectedIndex);
        return;
      }
      if (e.key === 'Home') {
        e.preventDefault();
        openMenu(0);
        return;
      }
      if (e.key === 'End') {
        e.preventDefault();
        openMenu(options.length - 1);
        return;
      }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (options.length === 0) return;
        const matchIdx = findTypeaheadMatch(e.key, (selectedIndex + 1) % options.length);
        if (matchIdx !== -1) {
          onChange(options[matchIdx].value);
          setActiveIndex(matchIdx);
        }
        return;
      }
      return;
    }

    if (e.altKey && e.key === 'ArrowUp') {
      e.preventDefault();
      commitIndex(activeIndex);
      return;
    }

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault();
        const nextIdx = Math.min(options.length - 1, activeIndex + 1);
        setActiveIndex(nextIdx);
        scrollOptionIntoView(nextIdx);
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        const prevIdx = Math.max(0, activeIndex - 1);
        setActiveIndex(prevIdx);
        scrollOptionIntoView(prevIdx);
        break;
      }
      case 'Home': {
        e.preventDefault();
        setActiveIndex(0);
        scrollOptionIntoView(0);
        break;
      }
      case 'End': {
        e.preventDefault();
        const lastIdx = options.length - 1;
        setActiveIndex(lastIdx);
        scrollOptionIntoView(lastIdx);
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        commitIndex(activeIndex);
        break;
      }
      default: {
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          const matchIdx = findTypeaheadMatch(e.key, (activeIndex + 1) % options.length);
          if (matchIdx !== -1) {
            setActiveIndex(matchIdx);
            scrollOptionIntoView(matchIdx);
          }
        }
      }
    }
  };

  return (
    <div ref={containerRef} className="sd-field">
      <span
        id={labelId}
        className="sd-field-label"
        onClick={() => triggerRef.current?.focus()}
      >
        {label}
      </span>

      <input type="hidden" name={name} value={value} />

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={`sd-select-trigger ${isOpen ? 'is-open' : ''}`}
        role="combobox"
        aria-labelledby={`${labelId} ${valueId}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={isOpen ? `${optionPrefix}-${activeIndex}` : undefined}
        onClick={() => {
          if (isOpen) {
            closeMenu(false);
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleKeyDown}
      >
        <span id={valueId} className="sd-select-value">
          {selectedOption?.label ?? value}
        </span>
        <ChevronDownIcon className="sd-select-chevron" />
      </button>

      {isOpen && menuCoords && (
        <ul
          ref={menuRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          data-placement={menuCoords.placement}
          className="sd-select-menu"
          style={{
            position: 'fixed',
            top: menuCoords.top !== undefined ? `${menuCoords.top}px` : undefined,
            bottom: menuCoords.bottom !== undefined ? `${menuCoords.bottom}px` : undefined,
            left: `${menuCoords.left}px`,
            width: `${menuCoords.width}px`,
            maxHeight: `${menuCoords.maxHeight}px`,
          }}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;
            return (
              <li
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                id={`${optionPrefix}-${idx}`}
                role="option"
                aria-selected={isSelected}
                data-active={isActive ? 'true' : 'false'}
                className="sd-select-option"
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commitIndex(idx)}
              >
                <span className="sd-select-opt-main">
                  <span className="sd-select-opt-index" aria-hidden="true">
                    0{idx + 1}
                  </span>
                  <span className="sd-select-opt-label">{opt.label}</span>
                </span>
                {isSelected && <CheckIcon className="sd-select-opt-check" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
