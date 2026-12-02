'use client';

/**
 * Animated cursor — CursorProvider / Cursor / CursorFollow / useCursor.
 *
 * Original design preserved (context-based positioning, motion values, spring
 * animation, alignment options, AnimatePresence). Production fixes:
 *
 *  - Positioning no longer uses a CSS `translate(-50%,-50%)` class on the same
 *    element Motion animates `scale` on (the two fought over `transform`).
 *    Position is now driven by Motion `x`/`y` values, and centring is done by an
 *    inner wrapper, so scale/enter/exit animations never break alignment.
 *  - `target="window"` mode: listens on the window and uses viewport
 *    coordinates, so the cursor stays correct while the page scrolls.
 *  - CursorFollow alignment is now computed from the follower's own size, so
 *    wide labels never overlap the cursor dot.
 *  - The native cursor is only hidden by the provider in `target="parent"`
 *    mode, and always restored on cleanup. In window mode the consumer owns it.
 *  - The first appearance no longer flies in from the top-left corner.
 */

import * as React from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  AnimatePresence,
  type HTMLMotionProps,
  type SpringOptions,
} from 'motion/react';
import { cn } from '@/lib/utils';

type CursorContextType = {
  cursorPos: { x: number; y: number };
  isActive: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  cursorRef: React.RefObject<HTMLDivElement | null>;
  mode: 'parent' | 'window';
};

const CursorContext = React.createContext<CursorContextType | undefined>(undefined);

const useCursor = (): CursorContextType => {
  const context = React.useContext(CursorContext);
  if (!context) {
    throw new Error('useCursor must be used within a CursorProvider');
  }
  return context;
};

type CursorProviderProps = React.ComponentProps<'div'> & {
  children: React.ReactNode;
  /**
   * `parent` (original behaviour): track the pointer inside the parent element.
   * `window`: track the pointer anywhere in the viewport (use with a fixed provider).
   */
  target?: 'parent' | 'window';
};

function CursorProvider({
  ref,
  children,
  target = 'parent',
  ...props
}: CursorProviderProps) {
  const [cursorPos, setCursorPos] = React.useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const cursorRef = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => containerRef.current as HTMLDivElement);

  React.useEffect(() => {
    if (!containerRef.current) return;

    if (target === 'window') {
      const handleMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        setCursorPos({ x: e.clientX, y: e.clientY });
        setIsActive(true);
      };
      const handleLeave = () => setIsActive(false);
      window.addEventListener('pointermove', handleMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', handleLeave);
      window.addEventListener('blur', handleLeave);
      return () => {
        window.removeEventListener('pointermove', handleMove);
        document.documentElement.removeEventListener('mouseleave', handleLeave);
        window.removeEventListener('blur', handleLeave);
      };
    }

    const parent = containerRef.current.parentElement;
    if (!parent) return;

    if (getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative';
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      setIsActive(true);
    };
    const handleMouseLeave = () => setIsActive(false);

    parent.addEventListener('mousemove', handleMouseMove);
    parent.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      parent.removeEventListener('mousemove', handleMouseMove);
      parent.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [target]);

  return (
    <CursorContext.Provider
      value={{ cursorPos, isActive, containerRef, cursorRef, mode: target }}
    >
      <div ref={containerRef} data-slot="cursor-provider" {...props}>
        {children}
      </div>
    </CursorContext.Provider>
  );
}

type CursorProps = HTMLMotionProps<'div'> & {
  ref?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
  /** Skip the spring and follow the pointer exactly (reduced motion). */
  instant?: boolean;
};

function Cursor({
  ref,
  children,
  className,
  style,
  instant = false,
  ...props
}: CursorProps) {
  const { cursorPos, isActive, containerRef, cursorRef, mode } = useCursor();
  React.useImperativeHandle(ref, () => cursorRef.current as HTMLDivElement);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 900, damping: 60, mass: 0.2 });
  const springY = useSpring(y, { stiffness: 900, damping: 60, mass: 0.2 });
  const seeded = React.useRef(false);

  // Parent mode only: hide the native cursor on the parent while active.
  React.useEffect(() => {
    if (mode !== 'parent') return;
    const parentElement = containerRef.current?.parentElement;
    if (parentElement && isActive) parentElement.style.cursor = 'none';
    return () => {
      if (parentElement) parentElement.style.cursor = 'default';
    };
  }, [containerRef, isActive, mode]);

  React.useEffect(() => {
    if (!isActive) {
      seeded.current = false;
      return;
    }
    x.set(cursorPos.x);
    y.set(cursorPos.y);
    if (instant || !seeded.current) {
      // appear exactly under the pointer, no fly-in from (0, 0)
      springX.jump(cursorPos.x);
      springY.jump(cursorPos.y);
      seeded.current = true;
    }
  }, [cursorPos, isActive, instant, x, y, springX, springY]);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          ref={cursorRef}
          data-slot="cursor"
          className={cn('pointer-events-none absolute left-0 top-0 z-[9999]', className)}
          style={{ x: springX, y: springY, originX: 0, originY: 0, ...style }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          {...props}
        >
          {/* centring lives on a child so it can never conflict with Motion's transform */}
          <div className="-translate-x-1/2 -translate-y-1/2">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type Align =
  | 'top'
  | 'top-left'
  | 'top-right'
  | 'bottom'
  | 'bottom-left'
  | 'bottom-right'
  | 'left'
  | 'right'
  | 'center';

type CursorFollowProps = HTMLMotionProps<'div'> & {
  ref?: React.Ref<HTMLDivElement>;
  sideOffset?: number;
  align?: Align;
  transition?: SpringOptions;
  children: React.ReactNode;
  /** Skip the spring and follow the pointer exactly (reduced motion). */
  instant?: boolean;
};

function CursorFollow({
  ref,
  sideOffset = 15,
  align = 'bottom-right',
  children,
  className,
  style,
  instant = false,
  transition = { stiffness: 500, damping: 50, bounce: 0 },
  ...props
}: CursorFollowProps) {
  const { cursorPos, isActive, cursorRef } = useCursor();
  const cursorFollowRef = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => cursorFollowRef.current as HTMLDivElement);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, transition);
  const springY = useSpring(y, transition);
  const seeded = React.useRef(false);

  // Where the follower's top-left corner sits relative to the cursor centre.
  const calculateOffset = React.useCallback(() => {
    const rect = cursorFollowRef.current?.getBoundingClientRect();
    const width = rect?.width ?? 0;
    const height = rect?.height ?? 0;
    const cursorRect = cursorRef.current?.getBoundingClientRect();
    const radius = Math.max(cursorRect?.width ?? 0, cursorRect?.height ?? 0) / 2;
    const g = sideOffset + radius;

    switch (align) {
      case 'center':
        return { x: -width / 2, y: -height / 2 };
      case 'top':
        return { x: -width / 2, y: -height - g };
      case 'top-left':
        return { x: -width - g, y: -height - g };
      case 'top-right':
        return { x: g, y: -height - g };
      case 'bottom':
        return { x: -width / 2, y: g };
      case 'bottom-left':
        return { x: -width - g, y: g };
      case 'bottom-right':
        return { x: g, y: g };
      case 'left':
        return { x: -width - g, y: -height / 2 };
      case 'right':
        return { x: g, y: -height / 2 };
      default:
        return { x: 0, y: 0 };
    }
  }, [align, sideOffset, cursorRef]);

  React.useEffect(() => {
    if (!isActive) {
      seeded.current = false;
      return;
    }
    const offset = calculateOffset();
    const nextX = cursorPos.x + offset.x;
    const nextY = cursorPos.y + offset.y;
    x.set(nextX);
    y.set(nextY);
    if (instant || !seeded.current) {
      springX.jump(nextX);
      springY.jump(nextY);
      seeded.current = true;
    }
  }, [calculateOffset, cursorPos, isActive, instant, x, y, springX, springY]);

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          ref={cursorFollowRef}
          data-slot="cursor-follow"
          className={cn('pointer-events-none absolute left-0 top-0 z-[9998]', className)}
          style={{ x: springX, y: springY, originX: 0, originY: 0, ...style }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          {...props}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export {
  CursorProvider,
  Cursor,
  CursorFollow,
  useCursor,
  type CursorContextType,
  type CursorProviderProps,
  type CursorProps,
  type CursorFollowProps,
};
