import { createElement, lazy, type ComponentType } from "react";

type Module<P> = { default: ComponentType<P> };
export type LazyRoute<P> = ComponentType<P> & { preload: () => Promise<unknown> };

/**
 * React.lazy med förladdning. När koden redan är hämtad (via preload) renderas
 * komponenten direkt utan att Suspense visar fallback – ingen blinkning vid start.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyRoute<P extends Record<string, any> = Record<string, never>>(
  factory: () => Promise<Module<P>>,
): LazyRoute<P> {
  let loaded: ComponentType<P> | null = null;
  let pending: Promise<Module<P>> | null = null;
  const preload = () => {
    pending ??= factory().then((module) => {
      loaded = module.default;
      return module;
    });
    return pending;
  };
  const Lazy = lazy(preload);
  const Route = (props: P) => createElement((loaded ?? Lazy) as ComponentType<P>, props);
  Route.preload = preload;
  return Route as LazyRoute<P>;
}

export function preloadRouteFor(
  pathname: string,
  matchers: [RegExp, { preload: () => Promise<unknown> }][],
): Promise<unknown> {
  const match = matchers.find(([pattern]) => pattern.test(pathname));
  return match ? match[1].preload().catch(() => undefined) : Promise.resolve();
}
