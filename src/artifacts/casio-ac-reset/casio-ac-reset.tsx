"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

import {
  ResetPlug,
  ResetSocket,
} from "@/artifacts/casio-ac-reset/reset-connectors";
import { ResetDisplay } from "@/artifacts/casio-ac-reset/reset-display";
import modulePhoto from "@/artifacts/casio-ac-reset/module.webp";
import styles from "@/artifacts/casio-ac-reset/styles.module.css";

const acResetLandingAnimation = {
  duration: 0.18,
  ease: [0.33, 1, 0.68, 1] as const,
};

const sceneWidth = 432;
const sceneHeight = 231;
const resetDelay = 1000;
const magnetRadius = 30;
const magnetPull = 0.28;
const minLandingDistance = 1;
const unplugDistance = 14;
const cableX = 72;
const cableY = 146;
const labelX = cableX - 16;

const contactIds = ["clip", "ac"] as const;
const contacts = {
  clip: { x: 131, y: 57, label: "the battery clip" },
  ac: { x: 239, y: 33, label: "the AC contact" },
};

const wires = [
  {
    id: "upper",
    label: "Upper cable end",
    start: { x: cableX, y: cableY - 34 },
  },
  {
    id: "lower",
    label: "Lower cable end",
    start: { x: cableX, y: cableY + 34 },
  },
] as const;

type Wire = (typeof wires)[number];
type WireId = Wire["id"];
type ContactId = (typeof contactIds)[number];
type Connections = Record<WireId, ContactId | null>;
type Point = { x: number; y: number };
type WireGesture = {
  wire: Wire;
  pointerId: number;
  start: Point;
  attached: ContactId | null;
  excludedContact?: ContactId;
};
type Drag = { id: WireId; tip: Point; contact?: ContactId };

const disconnected: Connections = { upper: null, lower: null };

const displayNames = {
  initial:
    "Casio F-91W LCD showing 4:49:29 PM, Sunday 28, with missing segments",
  off: "Casio F-91W LCD is off",
  boot: "Casio F-91W LCD reset to 12:00:00 AM, Sunday 01",
};

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const interpolatePoint = (from: Point, to: Point, progress: number): Point => ({
  x: from.x + (to.x - from.x) * progress,
  y: from.y + (to.y - from.y) * progress,
});

const isContactAvailable = (connections: Connections, id: ContactId) =>
  connections.upper !== id && connections.lower !== id;

const roundRoute = (points: Point[]) => {
  const corners = points.filter(
    (point, index) => index === 0 || distance(point, points[index - 1]) > 0
  );
  const position = ({ x, y }: Point) => `${x} ${y}`;
  let path = `M${position(corners[0])}`;

  for (let index = 1; index < corners.length - 1; index += 1) {
    const before = corners[index - 1];
    const corner = corners[index];
    const after = corners[index + 1];
    const radius = Math.min(
      10,
      distance(corner, before) / 2,
      distance(corner, after) / 2
    );
    const along = (point: Point) =>
      position({
        x: corner.x + Math.sign(point.x - corner.x) * radius,
        y: corner.y + Math.sign(point.y - corner.y) * radius,
      });
    path += `L${along(before)}Q${position(corner)} ${along(after)}`;
  }

  return `${path}L${position(corners[corners.length - 1])}`;
};

const wireRoute = ({ id, start }: Wire, tip: Point): Point[] => {
  const reach = Math.min(
    1,
    Math.abs(tip.x - start.x) / (contacts.clip.x - start.x)
  );

  if (id === "upper") {
    const railY = Math.max(8, Math.min(start.y, tip.y) - 14 * reach);
    const bendX = start.x + (tip.x - start.x) * 0.72;
    return [
      start,
      { x: start.x, y: railY },
      { x: bendX, y: railY },
      { x: bendX, y: tip.y },
      tip,
    ];
  }

  if (tip.x <= start.x) {
    return [start, { x: tip.x, y: start.y }, tip];
  }

  // ABOUTME: Route the lower end underneath the dock at the nearer contact
  // and around the module at the farther contact.
  const outer = Math.max(
    0,
    Math.min(1, (tip.x - contacts.clip.x) / (contacts.ac.x - contacts.clip.x))
  );
  const entryY = start.y + 14 * (1 - outer) * reach;
  const innerX = start.x + (tip.x - start.x) * 0.45;
  const bendX = innerX + (8 - innerX) * outer;
  const railY = Math.max(8, tip.y - 25);
  const bendY = tip.y + (railY - tip.y) * outer;
  return [
    start,
    { x: start.x, y: entryY },
    { x: bendX, y: entryY },
    { x: bendX, y: bendY },
    { x: tip.x, y: bendY },
    tip,
  ];
};

const CasioAcReset = () => {
  const stage = useRef<SVGSVGElement>(null);
  const gesture = useRef<WireGesture | null>(null);
  const snappedWire = useRef<WireId | null>(null);
  const landingAnimations = useRef<
    Partial<Record<WireId, ReturnType<typeof animate>>>
  >({});
  const [connections, setConnections] = useState(disconnected);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hasDragged, setHasDragged] = useState(false);
  const [landingTips, setLandingTips] = useState<
    Partial<Record<WireId, Point>>
  >({});
  const [booted, setBooted] = useState(false);
  const isInView = useInView(stage);
  const reducedMotion = useReducedMotion();
  const showDragHint = isInView && !reducedMotion && !hasDragged;
  const connected =
    connections.upper !== null &&
    connections.lower !== null &&
    !landingTips.upper &&
    !landingTips.lower;
  const phase = booted ? "boot" : connected ? "off" : "initial";

  useEffect(() => {
    const animations = landingAnimations.current;
    return () => {
      Object.values(animations).forEach((animation) => animation.stop());
    };
  }, []);

  useEffect(() => {
    if (!connected || booted) {
      return;
    }
    const timer = window.setTimeout(() => setBooted(true), resetDelay);
    return () => window.clearTimeout(timer);
  }, [booted, connected]);

  const nearbyContact = (point: Point, excluded?: ContactId) =>
    contactIds.find(
      (id) =>
        id !== excluded &&
        isContactAvailable(connections, id) &&
        distance(point, contacts[id]) <= magnetRadius
    );

  const toStage = (event: PointerEvent<HTMLButtonElement>) => {
    const transform = stage.current?.getScreenCTM();
    return (
      transform &&
      new DOMPoint(event.clientX, event.clientY).matrixTransform(
        transform.inverse()
      )
    );
  };

  const finishLanding = (id: WireId) => {
    delete landingAnimations.current[id];
    setLandingTips((current) => ({ ...current, [id]: undefined }));
  };

  const interruptLanding = (id: WireId) => {
    const animation = landingAnimations.current[id];
    if (animation) {
      animation.stop();
      finishLanding(id);
    }
  };

  const startDrag = (event: PointerEvent<HTMLButtonElement>, wire: Wire) => {
    if (event.button !== 0 || !event.isPrimary || gesture.current) {
      return;
    }

    snappedWire.current = null;
    const point = toStage(event);
    if (!point) {
      return;
    }

    const landingTip = landingTips[wire.id];
    if (landingTip) {
      interruptLanding(wire.id);
      setConnections((current) => ({ ...current, [wire.id]: null }));
      setDrag({ id: wire.id, tip: landingTip });
    }

    gesture.current = {
      wire,
      pointerId: event.pointerId,
      start: point,
      attached: landingTip ? null : connections[wire.id],
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const clearDrag = () => {
    gesture.current = null;
    setDrag(null);
  };

  const attachWire = (id: WireId, contact: ContactId, from: Point) => {
    snappedWire.current = id;
    clearDrag();
    const target = contacts[contact];
    if (!reducedMotion && distance(from, target) >= minLandingDistance) {
      setLandingTips((current) => ({ ...current, [id]: from }));
      landingAnimations.current[id] = animate(0, 1, {
        ...acResetLandingAnimation,
        onUpdate: (progress) => {
          setLandingTips((current) => ({
            ...current,
            [id]: interpolatePoint(from, target, progress),
          }));
        },
        onComplete: () => finishLanding(id),
      });
    }
    setConnections((current) =>
      isContactAvailable(current, contact)
        ? { ...current, [id]: contact }
        : current
    );
  };

  const dragWire = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    const point = toStage(event);
    if (!active || active.pointerId !== event.pointerId || !point) {
      return;
    }
    const { wire, start } = active;
    const movement = distance(point, start);
    if (!drag && movement < 4) {
      return;
    }

    if (active.attached) {
      if (movement < unplugDistance) {
        return;
      }
      // ABOUTME: Let the end escape the same magnet before it can snap back in.
      active.excludedContact = active.attached;
      active.attached = null;
      setConnections((current) => ({ ...current, [wire.id]: null }));
    }
    if (
      active.excludedContact &&
      distance(point, contacts[active.excludedContact]) > magnetRadius
    ) {
      active.excludedContact = undefined;
    }

    const contact = nearbyContact(point, active.excludedContact);
    let tip: Point = point;
    if (contact) {
      const target = contacts[contact];
      const proximity = 1 - distance(point, target) / magnetRadius;
      const attraction = proximity * proximity * magnetPull;
      tip = interpolatePoint(point, target, attraction);
    }

    if (!hasDragged) {
      setHasDragged(true);
    }
    setDrag({
      id: wire.id,
      tip: {
        x: Math.max(8, Math.min(sceneWidth - 8, tip.x)),
        y: Math.max(8, Math.min(sceneHeight - 8, tip.y)),
      },
      contact,
    });
  };

  const dropWire = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }

    const point = toStage(event);
    const contact =
      !active.attached && point && nearbyContact(point, active.excludedContact);
    if (contact) {
      const { wire } = active;
      attachWire(
        wire.id,
        contact,
        drag?.id === wire.id ? drag.tip : wire.start
      );
    } else {
      clearDrag();
    }
  };

  const cancelDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (gesture.current?.pointerId === event.pointerId) {
      clearDrag();
    }
  };

  const toggleWire = (event: MouseEvent<HTMLButtonElement>, id: WireId) => {
    if (
      gesture.current ||
      (event.detail !== 0 && (!connections[id] || snappedWire.current === id))
    ) {
      return;
    }

    interruptLanding(id);
    setConnections((current) => ({
      ...current,
      [id]: current[id]
        ? null
        : (contactIds.find((contact) => isContactAvailable(current, contact)) ??
          null),
    }));
  };

  const wireTips = wires.map((wire) => {
    const contact = connections[wire.id];
    const dragged = drag?.id === wire.id;
    const tip = dragged
      ? drag.tip
      : (landingTips[wire.id] ?? (contact ? contacts[contact] : wire.start));
    const route = contact || dragged ? wireRoute(wire, tip) : [wire.start];
    return { wire, contact, dragged, tip, route };
  });
  const [upper, lower] = wireTips;
  const cable = roundRoute([...upper.route.slice().reverse(), ...lower.route]);

  return (
    <div className={styles.stage}>
      <svg
        ref={stage}
        viewBox={`0 0 ${sceneWidth} ${sceneHeight}`}
        className={styles.drawing}
        role="img"
        aria-label={displayNames[phase]}
      >
        <image
          href={modulePhoto.src}
          x={104}
          y={20}
          width={224}
          height={211}
          className={styles.module}
        />
        <ResetDisplay phase={phase} />
        <text
          x={labelX}
          y={cableY}
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(-90 ${labelX} ${cableY})`}
          className={styles.label}
        >
          AC reset
        </text>
        <path d={cable} className={styles.wire} />
        {contactIds.map((id) => (
          <ResetSocket
            key={id}
            {...contacts[id]}
            occupied={!isContactAvailable(connections, id)}
            highlighted={drag?.contact === id}
          />
        ))}
        {wireTips.map(({ wire, contact, tip }) => (
          <ResetPlug key={wire.id} {...tip} ripple={showDragHint && !contact} />
        ))}
      </svg>
      {wireTips.map(({ wire, contact, dragged, tip }) => {
        const { id, label } = wire;

        return (
          <button
            key={id}
            type="button"
            className={styles.wireHit}
            style={{
              left: `${(tip.x / sceneWidth) * 100}%`,
              top: `${(tip.y / sceneHeight) * 100}%`,
            }}
            data-dragging={dragged || undefined}
            aria-label={
              contact
                ? `${label}, connected to ${contacts[contact].label}`
                : label
            }
            aria-pressed={contact !== null}
            onPointerDown={(event) => startDrag(event, wire)}
            onPointerMove={dragWire}
            onPointerUp={dropWire}
            onPointerCancel={cancelDrag}
            onLostPointerCapture={cancelDrag}
            onClick={(event) => toggleWire(event, id)}
          />
        );
      })}
      <span className="sr-only" role="status">
        {phase !== "initial" && displayNames[phase]}
      </span>
    </div>
  );
};

export default CasioAcReset;
