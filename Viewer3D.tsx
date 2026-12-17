import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import type { OrganId } from "../data/organs";
import {
  AnatomyScene, DEFAULT_OPTIONS, type CalloutSpec, type MarkerSpec, type SceneOptions, type ViewName,
} from "../three/AnatomyScene";

export interface Viewer3DHandle {
  setView: (v: ViewName) => void;
  zoomBy: (f: number) => void;
  rotateBy: (deg: number) => void;
  reset: () => void;
  focusOrgan: (id: OrganId) => void;
  restartStep: () => void;
}

interface Props {
  selected?: OrganId | null;
  hidden?: OrganId[];
  options?: Partial<SceneOptions>;
  onSelect?: (id: OrganId | null) => void;
  onHover?: (id: OrganId | null) => void;
  markers?: MarkerSpec[];
  onMarkerClick?: (id: OrganId) => void;
  callouts?: CalloutSpec[];
  journeyStep?: number | null;
  journeyPlaying?: boolean;
  journeySpeed?: number;
  fallback?: ReactNode;
  className?: string;
  initialView?: ViewName;
  onReady?: () => void;
}

export const Viewer3D = forwardRef<Viewer3DHandle, Props>(function Viewer3D(props, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<AnatomyScene | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const cbRef = useRef(props);
  cbRef.current = props;

  useImperativeHandle(ref, () => ({
    setView: (v) => sceneRef.current?.setView(v),
    zoomBy: (f) => sceneRef.current?.zoomBy(f),
    rotateBy: (d) => sceneRef.current?.rotateBy(d),
    reset: () => sceneRef.current?.resetView(),
    focusOrgan: (id) => sceneRef.current?.focusOrgan(id),
    restartStep: () => sceneRef.current?.restartJourneyStep(),
  }));

  useEffect(() => {
    if (!hostRef.current || !labelRef.current) return;
    if (!AnatomyScene.isSupported()) {
      setFailed(true);
      return;
    }
    let sc: AnatomyScene | null = null;
    try {
      sc = new AnatomyScene(hostRef.current, labelRef.current);
    } catch (e) {
      console.warn("WebGL indisponible", e);
      setFailed(true);
      return;
    }
    sceneRef.current = sc;
    (window as unknown as { __anat?: AnatomyScene }).__anat = sc;
    sc.setCallbacks({
      onSelect: (id) => cbRef.current.onSelect?.(id),
      onHover: (id) => cbRef.current.onHover?.(id),
      onMarkerClick: (id) => cbRef.current.onMarkerClick?.(id),
    });
    const p = cbRef.current;
    sc.setOptions({ ...DEFAULT_OPTIONS, ...p.options });
    sc.setHidden(p.hidden ?? []);
    sc.setMarkers(p.markers ?? []);
    sc.setCallouts(p.callouts ?? []);
    if (p.journeyStep !== undefined && p.journeyStep !== null) sc.setJourney(p.journeyStep, p.journeyPlaying ?? true, p.journeySpeed ?? 1);
    else sc.setSelected(p.selected ?? null);
    if (p.initialView && p.initialView !== "face") sc.setView(p.initialView);
    setReady(true);
    p.onReady?.();
    return () => {
      sc?.dispose();
      sceneRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setOptions(props.options ?? {});
  }, [props.options]);
  useEffect(() => {
    sceneRef.current?.setHidden(props.hidden ?? []);
  }, [props.hidden]);
  useEffect(() => {
    sceneRef.current?.setMarkers(props.markers ?? []);
  }, [props.markers]);
  useEffect(() => {
    sceneRef.current?.setCallouts(props.callouts ?? []);
  }, [props.callouts]);
  useEffect(() => {
    const s = sceneRef.current;
    if (!s) return;
    if (props.journeyStep !== undefined && props.journeyStep !== null) s.setJourney(props.journeyStep, props.journeyPlaying ?? true, props.journeySpeed ?? 1);
    else {
      s.setJourney(null);
      s.setSelected(props.selected ?? null);
    }
  }, [props.selected, props.journeyStep, props.journeyPlaying, props.journeySpeed, ready]);

  if (failed) {
    return (
      <div className={props.className}>
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4">
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-800 ring-1 ring-amber-200">
            La 3D n’est pas disponible sur cet appareil : diagramme 2D anatomique de secours.
          </p>
          <div className="min-h-0 w-full flex-1">{props.fallback}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${props.className?.includes("absolute") ? "" : "relative "}${props.className ?? ""}`}>
      <div ref={hostRef} className="absolute inset-0" />
      <div ref={labelRef} className="pointer-events-none absolute inset-0 overflow-hidden" />
      {!ready && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/30 border-t-cyan-300" />
        </div>
      )}
    </div>
  );
});
