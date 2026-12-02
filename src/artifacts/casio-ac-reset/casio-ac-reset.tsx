"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { useMediaQuery } from "usehooks-ts";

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

const desktopScene = { x: 0, y: 0, width: 432, height: 231 };
const compactScene = { x: 54, y: -64, width: 324, height: 300 };
const resetDelay = 1000;
const magnetRadius = 30;
const touchMagnetRadius = 36;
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
    compact: { label: "Left cable end", start: { x: 144, y: -24 } },
  },
  {
    id: "lower",
    label: "Lower cable end",
    start: { x: cableX, y: cableY + 34 },
    compact: { label: "Right cable end", start: { x: 288, y: -24 } },
  },
] as const;

type WireId = (typeof wires)[number]["id"];
type ContactId = (typeof contactIds)[number];
type Connections = Record<WireId, ContactId | null>;
type Point = { x: number; y: number };
type Wire = { id: WireId; label: string; start: Point };
type WireGesture = {
  wire: Wire;
  pointerId: number;
  start: Point;
  grabOffset: Point;
  attached: ContactId | null;
  startedOnLanding: boolean;
  moved: boolean;
  excludedContact?: ContactId;
};
type Drag = { id: WireId; tip: Point; contact?: ContactId };
type ResetState = "initial" | "ready" | "complete";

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

const compactWireRoute = ({ id, start }: Wire, tip: Point): Point[] => {
  const bendY = start.y + (tip.y - start.y) * (id === "upper" ? 0.4 : 0.65);
  return [start, { x: start.x, y: bendY }, { x: tip.x, y: bendY }, tip];
};

const CasioAcReset = () => {
  const stage = useRef<SVGSVGElement>(null);
  const gesture = useRef<WireGesture | null>(null);
  const suppressClick = useRef<WireId | null>(null);
  const landingAnimations = useRef<
    Partial<Record<WireId, ReturnType<typeof animate>>>
  >({});
  const [connections, setConnections] = useState(disconnected);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [landingTips, setLandingTips] = useState<
    Partial<Record<WireId, Point>>
  >({});
  const [resetState, setResetState] = useState<ResetState>("initial");
  const isInView = useInView(stage, { once: true });
  const reducedMotion = useReducedMotion();
  const compact = useMediaQuery("(width < 40rem)", {
    initializeWithValue: false,
  });
  const scene = compact ? compactScene : desktopScene;
  const routeWire = compact ? compactWireRoute : wireRoute;
  const showDragHint = isInView && !reducedMotion && !hasInteracted;
  const connected =
    connections.upper !== null &&
    connections.lower !== null &&
    !landingTips.upper &&
    !landingTips.lower;
  const resetting = connected && resetState !== "complete";
  const phase = resetting
    ? "off"
    : resetState === "initial"
      ? "initial"
      : "boot";

  useEffect(() => {
    const animations = landingAnimations.current;
    return () => {
      Object.values(animations).forEach((animation) => animation.stop());
    };
  }, []);

  useEffect(() => {
    if (!resetting) {
      return;
    }
    const timer = window.setTimeout(
      () => setResetState("complete"),
      resetDelay
    );
    return () => window.clearTimeout(timer);
  }, [resetting]);

  const nearbyContact = (
    point: Point,
    radius: number,
    excluded?: ContactId
  ) => {
    let nearest: ContactId | undefined;
    let nearestDistance = radius;
    for (const id of contactIds) {
      const distanceToContact = distance(point, contacts[id]);
      if (
        id !== excluded &&
        isContactAvailable(connections, id) &&
        distanceToContact <= nearestDistance
      ) {
        nearest = id;
        nearestDistance = distanceToContact;
      }
    }
    return nearest;
  };

  const toStage = (event: PointerEvent<HTMLButtonElement>) => {
    const transform = stage.current?.getScreenCTM();
    if (!transform) {
      return null;
    }
    const scale = Math.hypot(transform.a, transform.b);
    const touch = event.pointerType === "touch";
    return {
      point: new DOMPoint(event.clientX, event.clientY).matrixTransform(
        transform.inverse()
      ),
      radius: touch ? touchMagnetRadius / scale : magnetRadius,
      dragThreshold: (touch ? 8 : 4) / scale,
    };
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

  const disconnectWire = (id: WireId) => {
    setConnections((current) => ({ ...current, [id]: null }));
    setResetState((current) => (current === "complete" ? "ready" : current));
  };

  const startDrag = (
    event: PointerEvent<HTMLButtonElement>,
    wire: Wire,
    tip: Point
  ) => {
    if (event.button !== 0 || !event.isPrimary || gesture.current) {
      return;
    }

    suppressClick.current = null;
    const input = toStage(event);
    if (!input) {
      return;
    }
    const { point } = input;

    const landingTip = landingTips[wire.id];
    if (landingTip) {
      interruptLanding(wire.id);
      disconnectWire(wire.id);
      setDrag({ id: wire.id, tip: landingTip });
    }

    gesture.current = {
      wire,
      pointerId: event.pointerId,
      start: point,
      grabOffset:
        event.pointerType === "touch"
          ? { x: tip.x - point.x, y: tip.y - point.y }
          : { x: 0, y: 0 },
      attached: landingTip ? null : connections[wire.id],
      startedOnLanding: Boolean(landingTip),
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const clearDrag = () => {
    gesture.current = null;
    setDrag(null);
  };

  const attachWire = (id: WireId, contact: ContactId, from: Point) => {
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
    const input = toStage(event);
    if (!active || active.pointerId !== event.pointerId || !input) {
      return;
    }
    const { wire, start, grabOffset } = active;
    const { radius, dragThreshold } = input;
    const movement = distance(input.point, start);
    const point = {
      x: input.point.x + grabOffset.x,
      y: input.point.y + grabOffset.y,
    };
    if (!active.moved) {
      if (movement < dragThreshold) {
        return;
      }
      active.moved = true;
      setHasInteracted(true);
    }

    if (active.attached) {
      if (movement < unplugDistance) {
        return;
      }
      active.excludedContact = active.attached;
      active.attached = null;
      disconnectWire(wire.id);
    }
    if (
      active.excludedContact &&
      distance(point, contacts[active.excludedContact]) > radius
    ) {
      active.excludedContact = undefined;
    }

    const contact = nearbyContact(point, radius, active.excludedContact);
    let tip: Point = point;
    if (contact) {
      const target = contacts[contact];
      const proximity = 1 - distance(point, target) / radius;
      const attraction = proximity * proximity * magnetPull;
      tip = interpolatePoint(point, target, attraction);
    }

    setDrag({
      id: wire.id,
      tip: {
        x: Math.max(scene.x + 8, Math.min(scene.x + scene.width - 8, tip.x)),
        y: Math.max(scene.y + 8, Math.min(scene.y + scene.height - 8, tip.y)),
      },
      contact,
    });
  };

  const dropWire = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) {
      return;
    }

    // Pointer capture can dispatch a click even after a drag finishes.
    if (active.moved || active.startedOnLanding) {
      suppressClick.current = active.wire.id;
    }
    if (!active.moved) {
      clearDrag();
      return;
    }

    const input = toStage(event);
    const contact =
      !active.attached &&
      input &&
      nearbyContact(
        {
          x: input.point.x + active.grabOffset.x,
          y: input.point.y + active.grabOffset.y,
        },
        input.radius,
        active.excludedContact
      );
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
    const active = gesture.current;
    if (active?.pointerId === event.pointerId) {
      suppressClick.current = active.wire.id;
      clearDrag();
    }
  };

  const toggleWire = (event: MouseEvent<HTMLButtonElement>, id: WireId) => {
    if (
      gesture.current ||
      (event.detail !== 0 && suppressClick.current === id)
    ) {
      return;
    }

    setHasInteracted(true);
    if (connections[id]) {
      interruptLanding(id);
      disconnectWire(id);
      return;
    }

    setConnections((current) => ({
      ...current,
      [id]:
        contactIds.find((contact) => isContactAvailable(current, contact)) ??
        null,
    }));
  };

  const wireTips = wires.map((desktopWire) => {
    const wire = compact
      ? { id: desktopWire.id, ...desktopWire.compact }
      : desktopWire;
    const contact = connections[wire.id];
    const dragged = drag?.id === wire.id;
    const tip = dragged
      ? drag.tip
      : (landingTips[wire.id] ?? (contact ? contacts[contact] : wire.start));
    const route = contact || dragged ? routeWire(wire, tip) : [wire.start];
    return { wire, contact, dragged, tip, route };
  });
  const [upper, lower] = wireTips;
  const cable = roundRoute([...upper.route.slice().reverse(), ...lower.route]);

  return (
    <div className={styles.stage}>
      <svg
        ref={stage}
        viewBox={`${scene.x} ${scene.y} ${scene.width} ${scene.height}`}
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
          x={compact ? 216 : labelX}
          y={compact ? -50 : cableY}
          textAnchor="middle"
          dominantBaseline="central"
          transform={compact ? undefined : `rotate(-90 ${labelX} ${cableY})`}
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
              left: `${((tip.x - scene.x) / scene.width) * 100}%`,
              top: `${((tip.y - scene.y) / scene.height) * 100}%`,
            }}
            data-dragging={dragged || undefined}
            aria-label={
              contact
                ? `${label}, connected to ${contacts[contact].label}`
                : label
            }
            aria-pressed={contact !== null}
            onPointerDown={(event) => startDrag(event, wire, tip)}
            onPointerMove={dragWire}
            onPointerUp={dropWire}
            onPointerCancel={cancelDrag}
            onLostPointerCapture={cancelDrag}
            onClick={(event) => toggleWire(event, id)}
          />
        );
      })}
      <span className="sr-only" role="status">
        {connected ? displayNames[phase] : ""}
      </span>
    </div>
  );
};

export default CasioAcReset;
