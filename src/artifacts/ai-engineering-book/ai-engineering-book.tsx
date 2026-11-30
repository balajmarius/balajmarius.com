"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import styles from "./styles.module.css";

const assets =
  "/images/notes-on-ai-engineering-chapter-9-inference-optimisation/book";

const AiEngineeringBook = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    void import("./scene")
      .then(({ mountBook }) => {
        if (!signal.aborted) {
          return mountBook(stage, assets, signal, setReady);
        }
      })
      .catch(() => {
        if (!signal.aborted) {
          setReady(false);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-ready={ready}
      role={ready ? "group" : undefined}
      tabIndex={ready ? 0 : undefined}
      aria-label={
        ready
          ? "AI Engineering by Chip Huyen. Drag or use the arrow keys to rotate. Press Home to reset."
          : undefined
      }
    >
      <Image
        src={assets + "/preview.webp"}
        alt={ready ? "" : "AI Engineering by Chip Huyen"}
        width={1278}
        height={1068}
        loading="eager"
        draggable={false}
        className={styles.preview}
      />
    </div>
  );
};

export default AiEngineeringBook;
