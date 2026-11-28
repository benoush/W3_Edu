"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
} from "@solana/web3.js";
import bs58 from "bs58";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  List,
  Lock,
  Search,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button, ButtonLink } from "./ui/Button";
import { WalletConnectGate } from "./WalletConnectGate";

interface Quote {
  lamports: number;
  amountUsd: number;
  amountSol: number;
  treasuryAddress: string;
  solUsd: number;
}

interface BookStatus {
  priceUsd: number;
  quote: Quote;
  hasPdf: boolean;
  unlocked: boolean;
  unlockedAt: string | null;
}

const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

const connection = new Connection(
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl("devnet"),
  "confirmed"
);

interface OutlineEntry {
  title: string;
  page: number;
  children: OutlineEntry[];
}

const ZOOM_LEVELS = [0.75, 1, 1.25, 1.5, 2] as const;

function filterOutline(items: OutlineEntry[], query: string): OutlineEntry[] {
  const needle = query.trim().toLocaleLowerCase("fr");
  if (!needle) return items;

  const filtered: OutlineEntry[] = [];
  for (const item of items) {
    const children = filterOutline(item.children, needle);
    if (item.title.toLocaleLowerCase("fr").includes(needle)) {
      filtered.push(item);
    } else if (children.length > 0) {
      filtered.push({ ...item, children });
    }
  }
  return filtered;
}

function countEntries(items: OutlineEntry[]): number {
  return items.reduce(
    (total, item) => total + 1 + countEntries(item.children),
    0
  );
}

function expandableKeys(items: OutlineEntry[], prefix = ""): string[] {
  const keys: string[] = [];
  items.forEach((item, index) => {
    const key = `${prefix}${index}`;
    if (item.children.length > 0) {
      keys.push(key);
      keys.push(...expandableKeys(item.children, `${key}-`));
    }
  });
  return keys;
}

function currentEntry(items: OutlineEntry[], page: number): OutlineEntry | null {
  let best: OutlineEntry | null = null;
  const walk = (nodes: OutlineEntry[]) => {
    for (const item of nodes) {
      if (item.page <= page && (best === null || item.page > best.page)) {
        best = item;
      }
      walk(item.children);
    }
  };
  walk(items);
  return best;
}

function fallbackOutline(pageCount: number): OutlineEntry[] {
  if (!pageCount || pageCount <= 0) return [];
  const groups: OutlineEntry[] = [];
  const size = 10;
  for (let start = 1; start <= pageCount; start += size) {
    const end = Math.min(start + size - 1, pageCount);
    groups.push({
      title: `Pages ${start} à ${end}`,
      page: start,
      children: Array.from({ length: end - start + 1 }, (_, index) => ({
        title: `Page ${start + index}`,
        page: start + index,
        children: [],
      })),
    });
  }
  return groups;
}

function activeOutlineKeys(items: OutlineEntry[], page: number): string[] {
  const keys: string[] = [];
  const walk = (nodes: OutlineEntry[], prefix: string) => {
    let bestItem: OutlineEntry | null = null;
    let bestKey = "";
    for (let index = 0; index < nodes.length; index += 1) {
      const item = nodes[index];
      const key = `${prefix}${index}`;
      if (item.page <= page && (bestItem === null || item.page > bestItem.page)) {
        bestItem = item;
        bestKey = key;
      }
    }
    if (bestItem) {
      keys.push(bestKey);
      walk(bestItem.children, `${bestKey}-`);
    }
  };
  walk(items, "");
  return keys;
}

function ZoomControls({
  zoom,
  onZoomIn,
  onZoomOut,
  onReset,
}: {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-stone bg-white/95 p-0.5 shadow-[0_6px_18px_rgba(16,26,20,0.08)] backdrop-blur">
      <button
        type="button"
        aria-label="Dézoomer"
        disabled={zoom <= ZOOM_LEVELS[0]}
        onClick={onZoomOut}
        className="flex h-7 w-7 items-center justify-center rounded-full text-ink/70 transition hover:bg-sage/20 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-sage"
      >
        <ZoomOut className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Ajuster la page à l’écran"
        onClick={onReset}
        className="min-w-[50px] rounded-full px-1 py-1 text-[11px] font-medium tabular-nums text-ink/70 transition hover:bg-sage/20 focus-visible:outline-2 focus-visible:outline-sage"
      >
        {Math.round(zoom * 100)} %
      </button>
      <button
        type="button"
        aria-label="Zoomer"
        disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
        onClick={onZoomIn}
        className="flex h-7 w-7 items-center justify-center rounded-full text-ink/70 transition hover:bg-sage/20 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-sage"
      >
        <ZoomIn className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function OutlineTree({
  items,
  page,
  collapsed,
  activeKeys,
  onToggle,
  onSelect,
  prefix = "",
}: {
  items: OutlineEntry[];
  page: number;
  collapsed: Set<string>;
  activeKeys: Set<string>;
  onToggle: (key: string) => void;
  onSelect: (page: number) => void;
  prefix?: string;
}) {
  return (
    <ul className={prefix ? "ml-2.5 border-l border-stone pl-2.5" : "space-y-0.5"}>
      {items.map((item, index) => {
        const key = `${prefix}${index}`;
        const isCurrent = item.page === page;
        const isOnPath = activeKeys.has(key);
        const hasChildren = item.children.length > 0;
        const isCollapsed = collapsed.has(key);
        return (
          <li key={key}>
            <div className="flex items-center gap-0.5">
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => onToggle(key)}
                  aria-label={isCollapsed ? "Déplier la section" : "Replier la section"}
                  aria-expanded={!isCollapsed}
                  className="flex h-6 w-5 shrink-0 items-center justify-center rounded text-ink/45 transition hover:bg-stone/50 hover:text-ink focus-visible:outline-2 focus-visible:outline-sage"
                >
                  {isCollapsed ? (
                    <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              ) : (
                <span className="w-5 shrink-0" />
              )}
              <button
                type="button"
                onClick={() => onSelect(item.page)}
                aria-current={isCurrent ? "page" : undefined}
                className={`flex min-w-0 flex-1 items-baseline justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] leading-snug transition focus-visible:outline-2 focus-visible:outline-sage ${
                  isCurrent
                    ? "bg-sage/70 text-ink"
                    : isOnPath
                      ? "bg-stone/30 font-medium text-ink"
                      : "text-ink/70 hover:bg-stone/40 hover:text-ink"
                }`}
              >
                <span className="truncate">{item.title}</span>
                <span
                  className={`shrink-0 text-[11px] tabular-nums ${
                    isCurrent || isOnPath ? "text-ink/60" : "text-ink/40"
                  }`}
                >
                  {item.page}
                </span>
              </button>
            </div>
            {hasChildren && !isCollapsed && (
              <OutlineTree
                items={item.children}
                page={page}
                collapsed={collapsed}
                activeKeys={activeKeys}
                onToggle={onToggle}
                onSelect={onSelect}
                prefix={`${key}-`}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ProtectedReader({ status }: { status: BookStatus }) {
  const { publicKey } = useWallet();
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [outline, setOutline] = useState<OutlineEntry[]>([]);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [showContents, setShowContents] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(1);
  const [outlineQuery, setOutlineQuery] = useState("");
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [frameSize, setFrameSize] = useState({ width: 0, height: 0 });
  const contentsRef = useRef<HTMLElement>(null);
  const pageFrameRef = useRef<HTMLDivElement>(null);
  const zoom = ZOOM_LEVELS[zoomIndex];

  useEffect(() => {
    const frame = pageFrameRef.current;
    if (!frame) return;
    const measure = () => {
      const style = window.getComputedStyle(frame);
      const width =
        frame.clientWidth -
        (Number.parseFloat(style.paddingLeft) || 0) -
        (Number.parseFloat(style.paddingRight) || 0);
      const height =
        frame.clientHeight -
        (Number.parseFloat(style.paddingTop) || 0) -
        (Number.parseFloat(style.paddingBottom) || 0);
      setFrameSize({
        width: Math.max(0, width),
        height: Math.max(0, height),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/book/meta", { cache: "no-store" }).then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as
            | { error?: string }
            | null;
          throw new Error(data?.error || "Métadonnées indisponibles.");
        }
        return response.json() as Promise<{ pageCount: number }>;
      }),
      fetch("/api/book/outline", { cache: "no-store" })
        .then((response) =>
          response.ok
            ? (response.json() as Promise<{ outline: OutlineEntry[] }>)
            : Promise.resolve({ outline: [] as OutlineEntry[] })
        )
        .catch(() => ({ outline: [] as OutlineEntry[] })),
    ])
      .then(([meta, outlineData]) => {
        if (!active) return;
        setPageCount(meta.pageCount);
        setOutline(
          outlineData.outline?.length
            ? outlineData.outline
            : fallbackOutline(meta.pageCount)
        );
      })
      .catch((err: Error) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => setImageLoading(true), [page]);

  useEffect(() => {
    if (!pageCount || page >= pageCount) return;
    const preload = new window.Image();
    preload.src = `/api/book/page/${page + 1}`;
  }, [page, pageCount]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (
        (event.ctrlKey || event.metaKey) &&
        ["p", "s"].includes(event.key.toLowerCase())
      ) {
        event.preventDefault();
        return;
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        setZoomIndex((value) => Math.min(value + 1, ZOOM_LEVELS.length - 1));
        return;
      }
      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        setZoomIndex((value) => Math.max(0, value - 1));
        return;
      }
      if (event.key === "0") {
        event.preventDefault();
        setZoomIndex(1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setPage((value) => Math.min(value + 1, pageCount ?? value + 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setPage((value) => Math.max(1, value - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pageCount]);

  const goTo = (next: number) => {
    setPage(Math.max(1, Math.min(next, pageCount ?? next)));
    setShowContents(false);
  };

  const toggle = (key: string) =>
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const activeKeys = useMemo(
    () => activeOutlineKeys(outline, page),
    [outline, page]
  );
  const activeKeySet = useMemo(() => new Set(activeKeys), [activeKeys]);
  const visibleOutline = useMemo(
    () => filterOutline(outline, outlineQuery),
    [outline, outlineQuery]
  );
  const currentChapter = useMemo(
    () => currentEntry(outline, page),
    [outline, page]
  );
  const progress = pageCount
    ? Math.min(100, Math.round((page / pageCount) * 100))
    : 0;
  const pageDisplay = useMemo(() => {
    if (
      !naturalSize.width ||
      !naturalSize.height ||
      !frameSize.width ||
      !frameSize.height
    ) {
      return null;
    }
    const fit = Math.min(
      frameSize.width / naturalSize.width,
      frameSize.height / naturalSize.height
    );
    const width = naturalSize.width * fit * zoom;
    const height = naturalSize.height * fit * zoom;
    return {
      width: Math.round(width),
      height: Math.round(height),
      overflows: width > frameSize.width + 1 || height > frameSize.height + 1,
    };
  }, [naturalSize, frameSize, zoom]);
  const imageStyle = pageDisplay
    ? { width: `${pageDisplay.width}px`, height: `${pageDisplay.height}px` }
    : { width: "100%", height: "auto", maxWidth: "100%" };

  useEffect(() => {
    const active = contentsRef.current?.querySelector('[aria-current="page"]');
    active?.scrollIntoView({ block: "nearest" });
  }, [page, outlineQuery]);

  useEffect(() => {
    pageFrameRef.current?.scrollTo({ top: 0, left: 0 });
  }, [page, zoom]);

  const changeZoom = (direction: -1 | 1) =>
    setZoomIndex((value) =>
      Math.max(0, Math.min(ZOOM_LEVELS.length - 1, value + direction))
    );

  return (
    <div
      className="book-protected flex min-h-screen flex-col bg-paper"
      onContextMenu={(event) => event.preventDefault()}
      onCopy={(event) => event.preventDefault()}
      onCut={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
    >
      <header className="sticky top-0 z-30 border-b border-stone bg-paper/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-[1500px] items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 text-[13px] text-ink/70 transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Retour</span>
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-[16px] font-semibold sm:text-[17px]">
              3W, UN BITCOIN
            </h1>
            <p className="text-[11px] text-ink/55">Lecture protégée · Devnet</p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-stone bg-white p-0.5">
            <button
              type="button"
              aria-label="Page précédente"
              disabled={page <= 1}
              onClick={() => goTo(page - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink/70 transition hover:bg-sage/20 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-sage"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <label className="flex items-center gap-1 text-[12px] tabular-nums text-ink/60">
              <input
                type="number"
                min={1}
                max={pageCount ?? undefined}
                value={page}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (Number.isInteger(value) && value > 0) goTo(value);
                }}
                aria-label="Aller à la page"
                className="w-9 border-0 bg-transparent text-center text-[12px] tabular-nums text-ink outline-none"
              />
              <span>/ {pageCount ?? "…"}</span>
            </label>
            <button
              type="button"
              aria-label="Page suivante"
              disabled={pageCount != null && page >= pageCount}
              onClick={() => goTo(page + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink/70 transition hover:bg-sage/20 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-sage"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            aria-label="Afficher le sommaire"
            aria-expanded={showContents}
            onClick={() => setShowContents((value) => !value)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone bg-white text-ink/70 lg:hidden"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1500px] flex-1 gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(210px,250px)_minmax(0,1fr)_minmax(200px,230px)]">
        <aside
          className={`${
            showContents ? "block" : "hidden"
          } lg:sticky lg:top-[5.5rem] lg:block lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto`}
        >
          <div className="rounded-2xl border border-stone bg-white p-4 shadow-[0_10px_30px_rgba(16,26,20,0.04)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-[15px] font-semibold">Sommaire</h2>
                <p className="mt-1 text-[12px] text-ink/50">
                  {countEntries(outline)} repères · cliquez pour ouvrir
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  aria-label="Tout replier"
                  onClick={() => setCollapsed(new Set(expandableKeys(outline)))}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-stone text-ink/55 transition hover:border-sage hover:text-ink focus-visible:outline-2 focus-visible:outline-sage"
                >
                  <ChevronsDownUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Tout déplier"
                  onClick={() => setCollapsed(new Set())}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-stone text-ink/55 transition hover:border-sage hover:text-ink focus-visible:outline-2 focus-visible:outline-sage"
                >
                  <ChevronsUpDown className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {currentChapter && (
              <div className="mt-4 rounded-xl border border-sage/30 bg-sage/10 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sage-deep">
                  En cours
                </p>
                <p className="mt-1 truncate text-[13px] font-medium text-ink">
                  {currentChapter.title}
                </p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-sage/20">
                  <div
                    className="h-full rounded-full bg-sage-deep transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-ink/55">
                  Page {page} sur {pageCount ?? "…"}
                </p>
              </div>
            )}

            <label className="mt-4 flex items-center gap-2 rounded-full border border-stone bg-paper px-3 py-2 transition focus-within:border-sage">
              <Search className="h-3.5 w-3.5 shrink-0 text-ink/45" />
              <input
                type="search"
                value={outlineQuery}
                onChange={(event) => setOutlineQuery(event.target.value)}
                placeholder="Chercher un chapitre"
                aria-label="Chercher dans le sommaire"
                className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink/40"
              />
            </label>

            <nav
              ref={contentsRef}
              className="mt-3 max-h-[52vh] overflow-y-auto pr-1 lg:max-h-[calc(100vh-19rem)]"
            >
              <OutlineTree
                items={visibleOutline}
                page={page}
                collapsed={outlineQuery ? new Set() : collapsed}
                activeKeys={activeKeySet}
                onToggle={toggle}
                onSelect={goTo}
              />
              {visibleOutline.length === 0 && (
                <p className="px-2 py-3 text-[13px] text-ink/55">
                  {outlineQuery
                    ? "Aucun chapitre trouvé."
                    : "Sommaire indisponible."}
                </p>
              )}
            </nav>
          </div>
        </aside>

        <section className="min-w-0">
          {error && <p className="mb-3 text-[13px] text-revoked">{error}</p>}
          <div className="relative">
            <div
              ref={pageFrameRef}
              className={`flex h-[calc(100vh-10.5rem)] min-h-[420px] overflow-auto rounded-2xl border border-stone bg-white px-3 py-3 shadow-[0_18px_48px_rgba(16,26,20,0.07)] sm:px-5 sm:py-5 ${
                pageDisplay?.overflows ? "items-start" : "items-center"
              }`}
            >
              <div
                className={
                  pageDisplay?.overflows
                    ? "flex w-max min-w-full justify-start"
                    : "flex h-full w-full items-center justify-center"
                }
              >
                {/* La source PDF n'est jamais exposée : seule la page rendue est servie. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={page}
                  src={`/api/book/page/${page}`}
                  alt={`Page ${page} du livre 3W, UN BITCOIN`}
                  style={imageStyle}
                  onLoad={(event) => {
                    const image = event.currentTarget;
                    setNaturalSize({
                      width: image.naturalWidth,
                      height: image.naturalHeight,
                    });
                    setImageLoading(false);
                    setError(null);
                  }}
                  onError={() => {
                    setImageLoading(false);
                    setError("La page n’a pas pu être chargée.");
                  }}
                  className={`h-auto max-w-none select-none object-contain transition-opacity duration-200 ${
                    imageLoading ? "opacity-0" : "opacity-100"
                  }`}
                  draggable={false}
                />
              </div>
            </div>
            {imageLoading && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl bg-white/70 text-[13px] text-ink/50">
                Chargement de la page…
              </div>
            )}
            <div className="pointer-events-none absolute bottom-3 right-3 z-10">
              <div className="pointer-events-auto">
                <ZoomControls
                  zoom={zoom}
                  onZoomIn={() => changeZoom(1)}
                  onZoomOut={() => changeZoom(-1)}
                  onReset={() => {
                    setZoomIndex(1);
                    pageFrameRef.current?.scrollTo({ top: 0, left: 0 });
                  }}
                />
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => goTo(page - 1)}
            >
              <ArrowLeft className="h-4 w-4" />
              Précédent
            </Button>
            <p className="hidden text-[12px] text-ink/50 sm:block">
              ← → pages · + − zoom · 0 ajuster
            </p>
            <Button
              disabled={pageCount != null && page >= pageCount}
              onClick={() => goTo(page + 1)}
            >
              Suivant
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </section>

        <aside className="hidden lg:sticky lg:top-[5.5rem] lg:block lg:self-start">
          <div className="rounded-2xl border border-stone bg-white p-5">
            <p className="flex items-center gap-2 font-medium text-sage-deep">
              <ShieldCheck className="h-4 w-4" />
              Accès débloqué
            </p>
            <p className="mt-3 break-all text-[13px] text-ink/70">
              {publicKey?.toBase58()}
            </p>
            <p className="mt-4 text-[13px] leading-relaxed text-ink/60">
              Chaque page porte un filigrane lié à ce wallet. Le fichier PDF n’est
              jamais téléchargé ni affiché directement.
            </p>
            <p className="mt-3 text-[12px] leading-relaxed text-ink/50">
              Aucun lecteur web ne peut empêcher une capture d’écran ou un
              enregistrement externe. Le filigrane permet d’identifier la fuite.
            </p>
            {status.unlockedAt && (
              <p className="mt-4 text-[12px] text-ink/50">
                Depuis le {status.unlockedAt.slice(0, 10)}
              </p>
            )}
            <ButtonLink href="/examen" className="mt-5 w-full">
              Passer à l’examen
            </ButtonLink>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Paywall({ status, onUnlocked }: { status: BookStatus; onUnlocked: () => void }) {
  const { publicKey, signMessage, sendTransaction } = useWallet();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async () => {
    if (!publicKey || !signMessage || !sendTransaction || !status.hasPdf) return;
    setBusy(true);
    setError(null);
    try {
      const wallet = publicKey.toBase58();
      const nonce = crypto.randomUUID();
      const signedMessage = new TextEncoder().encode(
        `3W-LIVRE:${wallet}:${nonce}`
      );
      const walletSignature = await signMessage(signedMessage);
      if (!walletSignature) throw new Error("Signature refusée.");

      const memo = `3W-BOOK:${wallet}:${nonce}`;
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(status.quote.treasuryAddress),
          lamports: status.quote.lamports,
        }),
        new TransactionInstruction({
          programId: MEMO_PROGRAM_ID,
          keys: [],
          data: new TextEncoder().encode(memo) as unknown as Buffer,
        })
      );
      transaction.feePayer = publicKey;
      const { blockhash, lastValidBlockHeight } =
        await connection.getLatestBlockhash("confirmed");
      transaction.recentBlockhash = blockhash;

      const txSignature = await sendTransaction(transaction, connection, {
        preflightCommitment: "confirmed",
      });
      const confirmation = await connection.confirmTransaction(
        { signature: txSignature, blockhash, lastValidBlockHeight },
        "confirmed"
      );
      if (confirmation.value.err) throw new Error("Transaction non confirmée.");

      const response = await fetch("/api/book/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: wallet,
          walletSignature: bs58.encode(walletSignature),
          txSignature,
          nonce,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Déblocage impossible.");
      onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Paiement impossible.");
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (!publicKey || !signMessage) return;
    setBusy(true);
    setError(null);
    try {
      const wallet = publicKey.toBase58();
      const nonce = crypto.randomUUID();
      const signature = await signMessage(
        new TextEncoder().encode(`3W-RESTORE:${wallet}:${nonce}`)
      );
      if (!signature) throw new Error("Signature refusée.");
      const response = await fetch("/api/book/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress: wallet,
          walletSignature: bs58.encode(signature),
          nonce,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Récupération impossible.");
      onUnlocked();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Récupération impossible.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <div className="rounded-[2rem] border border-stone bg-white p-6 shadow-[0_18px_48px_rgba(16,26,20,0.07)] sm:p-10">
        <div className="flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] text-ink/50">
          <Lock className="h-4 w-4" />
          LIVRE · ACCÈS PAYANT
        </div>
        <h1 className="mt-5 max-w-[18ch] font-display text-4xl font-semibold sm:text-5xl">
          3W, UN BITCOIN
        </h1>
        <p className="mt-5 max-w-[62ch] text-ink/70">
          Le livre se débloque à partir de 5 dollars en SOL sur Solana Devnet.
          Le paiement est vérifié on-chain avant l’ouverture du lecteur.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-[13px] text-ink/55">Prix</p>
            <p className="mt-1 font-display text-2xl font-semibold">5 USD</p>
          </div>
          <div>
            <p className="text-[13px] text-ink/55">Montant</p>
            <p className="mt-1 font-display text-2xl font-semibold">
              {status.quote.amountSol} SOL
            </p>
          </div>
          <div>
            <p className="text-[13px] text-ink/55">Réseau</p>
            <p className="mt-1 font-display text-2xl font-semibold">Devnet</p>
          </div>
        </div>

        {!status.hasPdf && (
          <p className="mt-6 rounded-2xl border border-amber/40 bg-amber-soft p-4 text-[14px]">
            Le PDF n’est pas encore déposé. L’administrateur peut l’importer
            depuis le panneau « Livre » de l’administration.
          </p>
        )}
        {error && <p className="mt-6 text-revoked">{error}</p>}

        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="accent" disabled={busy || !status.hasPdf} onClick={() => void pay()}>
            {busy ? "Paiement en cours…" : "Débloquer le livre"}
          </Button>
          <Button
            variant="secondary"
            disabled={busy || !publicKey || !signMessage}
            onClick={() => void restore()}
          >
            J’ai déjà payé
          </Button>
          <ButtonLink href="/examen" variant="secondary">
            Voir l’examen
          </ButtonLink>
        </div>
        <p className="mt-3 text-[12px] text-ink/50">
          Paiement déjà effectué mais accès perdu ? Récupérez-le avec le même wallet.
        </p>
        <p className="mt-5 text-[13px] leading-relaxed text-ink/55">
          Aucune phrase secrète n’est demandée. Le wallet affiche la transaction
          avant signature. Le certificat reste un parcours séparé, également à
          5 dollars, délivré seulement après 9 bonnes réponses sur 10.
        </p>
      </div>
    </div>
  );
}

function BookExperience() {
  const { publicKey } = useWallet();
  const [status, setStatus] = useState<BookStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!publicKey) return;
    try {
      const response = await fetch(
        `/api/book/status?wallet=${encodeURIComponent(publicKey.toBase58())}`,
        { cache: "no-store" }
      );
      if (!response.ok) throw new Error("Statut indisponible.");
      setStatus((await response.json()) as BookStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lecture impossible.");
    }
  }, [publicKey]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center text-revoked">
        {error}
      </div>
    );
  }
  if (!status) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center text-ink/55">
        Vérification de l’accès…
      </div>
    );
  }
  if (status.unlocked && status.hasPdf) {
    return <ProtectedReader status={status} />;
  }
  return <Paywall status={status} onUnlocked={() => void load()} />;
}

export function PaidBookReader() {
  return (
    <WalletConnectGate sectionName="au livre 3W, UN BITCOIN">
      <BookExperience />
    </WalletConnectGate>
  );
}
