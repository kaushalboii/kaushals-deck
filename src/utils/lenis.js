function clamp(min, val, max) {
  return Math.max(min, Math.min(max, val));
}

class Animate {
  isRunning = false;
  value = 0;
  from = 0;
  to = 0;
  currentTime = 0;
  lerp;
  duration;
  easing;
  onUpdate;

  advance(deltaTime) {
    if (!this.isRunning) return;
    let completed = false;
    if (this.duration && this.easing) {
      this.currentTime += deltaTime;
      const linearProgress = clamp(0, this.currentTime / this.duration, 1);
      completed = linearProgress >= 1;
      const easedProgress = completed ? 1 : this.easing(linearProgress);
      this.value = this.from + (this.to - this.from) * easedProgress;
    } else if (this.lerp) {
      const damping = 60 * this.lerp;
      const factor = 1 - Math.exp(-damping * deltaTime);
      this.value = (1 - factor) * this.value + factor * this.to;
      if (Math.round(this.value) === Math.round(this.to)) {
        this.value = this.to;
        completed = true;
      }
    } else {
      this.value = this.to;
      completed = true;
    }
    if (completed) this.stop();
    this.onUpdate?.(this.value, completed);
  }

  stop() {
    this.isRunning = false;
  }

  fromTo(from, to, { lerp, duration, easing, onStart, onUpdate } = {}) {
    this.from = this.value = from;
    this.to = to;
    this.lerp = lerp;
    this.duration = duration;
    this.easing = easing;
    this.currentTime = 0;
    this.isRunning = true;
    onStart?.();
    this.onUpdate = onUpdate;
  }
}

function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      fn.apply(this, args);
    }, delay);
  };
}

class Dimensions {
  width = 0;
  height = 0;
  scrollHeight = 0;
  scrollWidth = 0;
  debouncedResize;
  wrapperResizeObserver;
  contentResizeObserver;

  constructor(wrapper, content, { autoResize = true, debounceDelay = 250 } = {}) {
    this.wrapper = wrapper;
    this.content = content;
    if (autoResize) {
      this.debouncedResize = debounce(this.resize, debounceDelay);
      if (this.wrapper instanceof Window) {
        window.addEventListener('resize', this.debouncedResize);
      } else {
        this.wrapperResizeObserver = new ResizeObserver(this.debouncedResize);
        this.wrapperResizeObserver.observe(this.wrapper);
      }
      this.contentResizeObserver = new ResizeObserver(this.debouncedResize);
      this.contentResizeObserver.observe(this.content);
    }
    this.resize();
  }

  destroy() {
    this.wrapperResizeObserver?.disconnect();
    this.contentResizeObserver?.disconnect();
    if (this.wrapper === window && this.debouncedResize) {
      window.removeEventListener('resize', this.debouncedResize);
    }
  }

  resize = () => {
    this.onWrapperResize();
    this.onContentResize();
  };

  onWrapperResize = () => {
    if (this.wrapper instanceof Window) {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
    } else {
      this.width = this.wrapper.clientWidth;
      this.height = this.wrapper.clientHeight;
    }
  };

  onContentResize = () => {
    if (this.wrapper instanceof Window) {
      this.scrollHeight = this.content.scrollHeight;
      this.scrollWidth = this.content.scrollWidth;
    } else {
      this.scrollHeight = this.wrapper.scrollHeight;
      this.scrollWidth = this.wrapper.scrollWidth;
    }
  };

  get limit() {
    return {
      x: this.scrollWidth - this.width,
      y: this.scrollHeight - this.height,
    };
  }
}

class Emitter {
  events = {};

  emit(event, ...args) {
    const callbacks = this.events[event] || [];
    for (let i = 0; i < callbacks.length; i++) {
      callbacks[i]?.(...args);
    }
  }

  on(event, cb) {
    if (this.events[event]) this.events[event].push(cb);
    else this.events[event] = [cb];
    return () => {
      this.events[event] = this.events[event]?.filter((fn) => fn !== cb);
    };
  }

  off(event, cb) {
    this.events[event] = this.events[event]?.filter((fn) => fn !== cb);
  }

  destroy() {
    this.events = {};
  }
}

const LINE_HEIGHT = 100 / 6;
const WHEEL_OPTS = { passive: false };

function convertDelta(mode, pageSize) {
  return mode === 1 ? LINE_HEIGHT : mode === 2 ? pageSize : 1;
}

class VirtualScroll {
  touchStart = { x: 0, y: 0 };
  lastDelta = { x: 0, y: 0 };
  window = { width: 0, height: 0 };
  emitter = new Emitter();

  constructor(element, options = { wheelMultiplier: 1, touchMultiplier: 1 }) {
    this.element = element;
    this.options = options;
    window.addEventListener('resize', this.onWindowResize);
    this.onWindowResize();
    this.element.addEventListener('wheel', this.onWheel, WHEEL_OPTS);
    this.element.addEventListener('touchstart', this.onTouchStart, WHEEL_OPTS);
    this.element.addEventListener('touchmove', this.onTouchMove, WHEEL_OPTS);
    this.element.addEventListener('touchend', this.onTouchEnd, WHEEL_OPTS);
  }

  on(event, cb) {
    return this.emitter.on(event, cb);
  }

  destroy() {
    this.emitter.destroy();
    window.removeEventListener('resize', this.onWindowResize);
    this.element.removeEventListener('wheel', this.onWheel, WHEEL_OPTS);
    this.element.removeEventListener('touchstart', this.onTouchStart, WHEEL_OPTS);
    this.element.removeEventListener('touchmove', this.onTouchMove, WHEEL_OPTS);
    this.element.removeEventListener('touchend', this.onTouchEnd, WHEEL_OPTS);
  }

  onTouchStart = (e) => {
    const { clientX, clientY } = e.targetTouches ? e.targetTouches[0] : e;
    this.touchStart.x = clientX;
    this.touchStart.y = clientY;
    this.lastDelta = { x: 0, y: 0 };
    this.emitter.emit('scroll', { deltaX: 0, deltaY: 0, event: e });
  };

  onTouchMove = (e) => {
    const { clientX, clientY } = e.targetTouches ? e.targetTouches[0] : e;
    const deltaX = -(clientX - this.touchStart.x) * this.options.touchMultiplier;
    const deltaY = -(clientY - this.touchStart.y) * this.options.touchMultiplier;
    this.touchStart.x = clientX;
    this.touchStart.y = clientY;
    this.lastDelta = { x: deltaX, y: deltaY };
    this.emitter.emit('scroll', { deltaX, deltaY, event: e });
  };

  onTouchEnd = (e) => {
    this.emitter.emit('scroll', {
      deltaX: this.lastDelta.x,
      deltaY: this.lastDelta.y,
      event: e,
    });
  };

  onWheel = (e) => {
    let { deltaX, deltaY, deltaMode } = e;
    deltaX *= convertDelta(deltaMode, this.window.width);
    deltaY *= convertDelta(deltaMode, this.window.height);
    deltaX *= this.options.wheelMultiplier;
    deltaY *= this.options.wheelMultiplier;
    this.emitter.emit('scroll', { deltaX, deltaY, event: e });
  };

  onWindowResize = () => {
    this.window = { width: window.innerWidth, height: window.innerHeight };
  };
}

const defaultEasing = (t) => Math.min(1, 1.001 - 2 ** (-10 * t));

export class Lenis {
  _isScrolling = false;
  _isStopped = false;
  _isLocked = false;
  _preventNextNativeScrollEvent = false;
  _resetVelocityTimeout = null;
  _rafId = null;
  _isDraggingSelection = false;
  reducedMotionMediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  isTouching = false;
  isIos = /iP(hone|ad|od)/.test(navigator.platform) ||
    (navigator.userAgent.includes('Mac') && 'ontouchend' in document);
  time = 0;
  userData = {};
  lastVelocity = 0;
  velocity = 0;
  direction = 0;

  constructor({
    wrapper = window,
    content = document.documentElement,
    eventsTarget = wrapper,
    smoothWheel = true,
    syncTouch = false,
    syncTouchLerp = 0.075,
    touchInertiaExponent = 1.7,
    duration,
    easing,
    lerp = 0.1,
    infinite = false,
    orientation = 'vertical',
    gestureOrientation = 'vertical',
    touchMultiplier = 1,
    wheelMultiplier = 1,
    autoResize = true,
    prevent,
    virtualScroll,
    overscroll = true,
    autoRaf = false,
    anchors = false,
    autoToggle = false,
    allowNestedScroll = false,
    stopInertiaOnNavigate = false,
  } = {}) {
    this.options = {
      wrapper,
      content,
      eventsTarget,
      smoothWheel,
      syncTouch,
      syncTouchLerp,
      touchInertiaExponent,
      duration,
      easing,
      lerp,
      infinite,
      orientation,
      gestureOrientation,
      touchMultiplier,
      wheelMultiplier,
      autoResize,
      prevent,
      virtualScroll,
      overscroll,
      autoRaf,
      anchors,
      autoToggle,
      allowNestedScroll,
      stopInertiaOnNavigate,
    };

    this.animate = new Animate();
    this.emitter = new Emitter();
    this.dimensions = new Dimensions(wrapper, content, { autoResize });
    this.updateClassName();

    this.animatedScroll = this.targetScroll = this.actualScroll;
    this.options.wrapper.addEventListener('scroll', this.onNativeScroll);
    this.options.wrapper.addEventListener('pointerdown', this.onPointerDown);
    if (this.options.anchors || this.options.stopInertiaOnNavigate) {
      this.options.wrapper.addEventListener('click', this.onClick);
    }

    this.virtualScroll = new VirtualScroll(eventsTarget, {
      wheelMultiplier,
      touchMultiplier,
    });
    this.virtualScroll.on('scroll', this.onVirtualScroll);

    if (this.options.autoRaf) {
      this._rafId = requestAnimationFrame(this.raf);
    }
  }

  get rootElement() {
    return this.options.wrapper === window
      ? document.documentElement
      : this.options.wrapper;
  }

  get isHorizontal() {
    return this.options.orientation === 'horizontal';
  }

  get actualScroll() {
    if (this.options.wrapper === window) {
      return this.isHorizontal ? window.scrollX : window.scrollY;
    }
    return this.isHorizontal
      ? this.options.wrapper.scrollLeft
      : this.options.wrapper.scrollTop;
  }

  get scroll() {
    return this.options.infinite
      ? ((this.animatedScroll % this.limit) + this.limit) % this.limit
      : this.animatedScroll;
  }

  get limit() {
    return this.isHorizontal ? this.dimensions.limit.x : this.dimensions.limit.y;
  }

  get prefersReducedMotion() {
    return this.reducedMotionMediaQuery.matches;
  }

  get isStopped() {
    return this._isStopped;
  }

  get isLocked() {
    return this._isLocked;
  }

  get isScrolling() {
    return this._isScrolling;
  }

  set isScrolling(val) {
    if (this._isScrolling !== val) {
      this._isScrolling = val;
      this.updateClassName();
    }
  }

  updateClassName() {
    this.cleanUpClassName();
    this.rootElement.classList.add('lenis');
    if (this.isStopped) this.rootElement.classList.add('lenis-stopped');
    if (this.isScrolling) this.rootElement.classList.add('lenis-scrolling');
    if (this.isScrolling === 'smooth') this.rootElement.classList.add('lenis-smooth');
  }

  cleanUpClassName() {
    for (const cls of Array.from(this.rootElement.classList)) {
      if (cls === 'lenis' || cls.startsWith('lenis-')) {
        this.rootElement.classList.remove(cls);
      }
    }
  }

  destroy() {
    this.emitter.destroy();
    this.options.wrapper.removeEventListener('scroll', this.onNativeScroll);
    this.options.wrapper.removeEventListener('pointerdown', this.onPointerDown);
    if (this.options.anchors || this.options.stopInertiaOnNavigate) {
      this.options.wrapper.removeEventListener('click', this.onClick);
    }
    this.virtualScroll.destroy();
    this.dimensions.destroy();
    this.cleanUpClassName();
    if (this._rafId) cancelAnimationFrame(this._rafId);
  }

  on(event, cb) {
    return this.emitter.on(event, cb);
  }

  off(event, cb) {
    return this.emitter.off(event, cb);
  }

  setScroll(val) {
    if (this.isHorizontal) {
      this.options.wrapper.scrollTo({ left: val, behavior: 'instant' });
    } else {
      this.options.wrapper.scrollTo({ top: val, behavior: 'instant' });
    }
  }

  onPointerDown = (e) => {
    if (e.button === 1) this.reset();
  };

  onClick = (e) => {
    const links = e
      .composedPath()
      .filter((el) => el instanceof HTMLAnchorElement && el.href)
      .map((el) => new URL(el.href));
    const current = new URL(window.location.href);
    if (this.options.stopInertiaOnNavigate) {
      if (links.some((u) => current.host === u.host && current.pathname !== u.pathname)) {
        this.reset();
      }
    }
  };

  onVirtualScroll = (e) => {
    if (typeof this.options.virtualScroll === 'function' && this.options.virtualScroll(e) === false) {
      return;
    }
    const { deltaX, deltaY, event } = e;
    this.emitter.emit('virtual-scroll', { deltaX, deltaY, event });
    if (event.ctrlKey || event.lenisStopPropagation) return;

    const isTouch = event.type.includes('touch');
    const isWheel = event.type.includes('wheel');
    this.isTouching = event.type === 'touchstart' || event.type === 'touchmove';

    const zero = deltaX === 0 && deltaY === 0;
    if (this.options.syncTouch && isTouch && event.type === 'touchstart' && zero && !this.isStopped && !this.isLocked) {
      this.reset();
      return;
    }
    const wrongAxis =
      (this.options.gestureOrientation === 'vertical' && deltaY === 0) ||
      (this.options.gestureOrientation === 'horizontal' && deltaX === 0);
    if (zero || wrongAxis) return;

    if (this.isStopped || this.isLocked) {
      if (event.cancelable) event.preventDefault();
      return;
    }

    if (!((this.options.syncTouch && isTouch) || (this.options.smoothWheel && isWheel))) {
      this.isScrolling = 'native';
      this.animate.stop();
      event.lenisStopPropagation = true;
      return;
    }

    let delta = deltaY;
    if (this.options.gestureOrientation === 'both') {
      delta = Math.abs(deltaY) > Math.abs(deltaX) ? deltaY : deltaX;
    } else if (this.options.gestureOrientation === 'horizontal') {
      delta = deltaX;
    }

    if (event.cancelable) event.preventDefault();

    const syncTouch = isTouch && this.options.syncTouch;
    const isTouchEnd = isTouch && event.type === 'touchend';
    if (isTouchEnd) {
      delta = Math.sign(delta) * Math.abs(this.velocity) ** this.options.touchInertiaExponent;
    }

    this.scrollTo(this.targetScroll + delta, {
      programmatic: false,
      ...(syncTouch
        ? { lerp: isTouchEnd ? this.options.syncTouchLerp : 1 }
        : {
            lerp: this.options.lerp,
            duration: this.options.duration,
            easing: this.options.easing,
          }),
    });
  };

  resize() {
    this.dimensions.resize();
    this.animatedScroll = this.targetScroll = this.actualScroll;
    this.emit();
  }

  emit() {
    this.emitter.emit('scroll', this);
  }

  onNativeScroll = () => {
    if (this._resetVelocityTimeout !== null) {
      clearTimeout(this._resetVelocityTimeout);
      this._resetVelocityTimeout = null;
    }
    if (this._preventNextNativeScrollEvent) {
      this._preventNextNativeScrollEvent = false;
      return;
    }
    if (this.isScrolling === false || this.isScrolling === 'native') {
      const prev = this.animatedScroll;
      this.animatedScroll = this.targetScroll = this.actualScroll;
      this.lastVelocity = this.velocity;
      this.velocity = this.animatedScroll - prev;
      this.direction = Math.sign(this.animatedScroll - prev);
      if (!this.isStopped) this.isScrolling = 'native';
      this.emit();
      if (this.velocity !== 0) {
        this._resetVelocityTimeout = setTimeout(() => {
          this.lastVelocity = this.velocity;
          this.velocity = 0;
          this.isScrolling = false;
          this.emit();
        }, 400);
      }
    }
  };

  reset() {
    this._isLocked = false;
    this.isScrolling = false;
    this.animatedScroll = this.targetScroll = this.actualScroll;
    this.lastVelocity = this.velocity = 0;
    this.animate.stop();
  }

  start() {
    if (this.isStopped) {
      this.reset();
      this._isStopped = false;
      this.updateClassName();
      this.emit();
    }
  }

  stop() {
    if (!this.isStopped) {
      this.reset();
      this._isStopped = true;
      this.updateClassName();
      this.emit();
    }
  }

  raf = (time) => {
    const dt = time - (this.time || time);
    this.time = time;
    this.animate.advance(0.001 * dt);
    if (this.options.autoRaf) {
      this._rafId = requestAnimationFrame(this.raf);
    }
  };

  scrollTo(
    target,
    {
      offset = 0,
      immediate = false,
      lock = false,
      programmatic = true,
      lerp = programmatic ? this.options.lerp : undefined,
      duration = programmatic ? this.options.duration : undefined,
      easing = programmatic ? this.options.easing : undefined,
      onStart,
      onComplete,
      force = false,
      userData,
    } = {}
  ) {
    if (this.prefersReducedMotion) {
      if (programmatic) immediate = true;
      else {
        lerp = 1;
        duration = undefined;
        easing = undefined;
      }
    }
    if ((this.isStopped || this.isLocked) && !force) return;

    let pos = target;
    if (typeof pos === 'number') {
      pos += offset;
      pos = clamp(0, pos, this.limit);
      if (pos === this.targetScroll && !force) {
        onStart?.(this);
        onComplete?.(this);
        return;
      }
      this.userData = userData ?? {};
      if (immediate) {
        this.animatedScroll = this.targetScroll = pos;
        this.setScroll(this.scroll);
        this.reset();
        this.preventNextNativeScrollEvent();
        this.emit();
        onComplete?.(this);
        this.userData = {};
        return;
      }
      if (!programmatic) this.targetScroll = pos;
      if (typeof duration === 'number' && typeof easing !== 'function') easing = defaultEasing;
      else if (typeof easing === 'function' && typeof duration !== 'number') duration = 1;

      this.animate.fromTo(this.animatedScroll, pos, {
        duration,
        easing,
        lerp,
        onStart: () => {
          if (lock) this._isLocked = true;
          this.isScrolling = 'smooth';
          onStart?.(this);
        },
        onUpdate: (val, done) => {
          this.isScrolling = 'smooth';
          this.lastVelocity = this.velocity;
          this.velocity = val - this.animatedScroll;
          this.direction = Math.sign(this.velocity);
          this.animatedScroll = val;
          this.setScroll(this.scroll);
          if (programmatic) this.targetScroll = val;
          if (!done) this.emit();
          if (done) {
            this.reset();
            this.emit();
            onComplete?.(this);
            this.userData = {};
            this.preventNextNativeScrollEvent();
          }
        },
      });
    }
  }

  preventNextNativeScrollEvent() {
    this._preventNextNativeScrollEvent = true;
    requestAnimationFrame(() => {
      this._preventNextNativeScrollEvent = false;
    });
  }
}
