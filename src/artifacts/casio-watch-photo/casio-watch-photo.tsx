"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { playCasioBeep } from "@/artifacts/casio-watch-photo/casio-beep";
import {
  CasioDateSegments,
  CasioTimeMarkers,
  CasioTimeSegments,
  CasioWeekdays,
} from "@/artifacts/casio-watch-photo/casio-lcd-segments";
import pressedButton from "@/artifacts/casio-watch-photo/button-pressed.webp";
import casioPhoto from "@/artifacts/casio-watch-photo/casio-f91w-golden-gate.webp";
import styles from "@/artifacts/casio-watch-photo/styles.module.css";

const displayViewBox = "65 47 600 286";
const pressDuration = 140;

const CasioDisplay = () => {
  const [time, setTime] = useState<Date>();

  useEffect(() => {
    let timer: number | undefined;

    const refreshTime = () => {
      window.clearTimeout(timer);

      const now = new Date();
      setTime(now);

      if (!document.hidden) {
        timer = window.setTimeout(refreshTime, 1000 - now.getMilliseconds());
      }
    };

    refreshTime();
    document.addEventListener("visibilitychange", refreshTime);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshTime);
    };
  }, []);

  if (!time) {
    return null;
  }

  const hours = time.getHours();

  return (
    <>
      <svg
        className={styles.display}
        viewBox={displayViewBox}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <CasioDateSegments
          weekday={CasioWeekdays[time.getDay()]}
          day={time.getDate()}
        />
        <CasioTimeMarkers hours={hours} />
      </svg>
      <svg
        className={`${styles.display} ${styles.timeDigits}`}
        viewBox={displayViewBox}
        preserveAspectRatio="none"
        role="img"
        aria-label={time.toLocaleString("en", {
          dateStyle: "full",
          timeStyle: "medium",
          hourCycle: "h12",
        })}
      >
        <CasioTimeSegments
          hours={hours}
          minutes={time.getMinutes()}
          seconds={time.getSeconds()}
        />
      </svg>
    </>
  );
};

const CasioWatchPhoto = () => {
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [buttonPressed, setButtonPressed] = useState(false);
  const releaseTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(releaseTimer.current), []);

  const pressButton = () => {
    void playCasioBeep();
    window.clearTimeout(releaseTimer.current);
    setButtonPressed(true);
    releaseTimer.current = window.setTimeout(
      () => setButtonPressed(false),
      pressDuration
    );
  };

  return (
    <div className={styles.artifact}>
      <div className={styles.watch}>
        <Image
          src={casioPhoto}
          alt="A black Casio F-91W on a green cutting mat, with the bridge visible in its display"
          className={styles.photo}
          onLoad={() => setPhotoLoaded(true)}
        />
        {photoLoaded && (
          <>
            <CasioDisplay />
            <button
              type="button"
              aria-label="Press the Casio side button"
              className={styles.sideButton}
              data-pressed={buttonPressed}
              onClick={pressButton}
            />
            <Image
              src={pressedButton}
              alt=""
              className={styles.pressedButton}
              loading="eager"
              draggable={false}
            />
          </>
        )}
      </div>
      <p id="casio-watch-photo-caption" className={styles.caption}>
        My Casio F-91W with the Golden Gate Bridge behind the LCD.
      </p>
    </div>
  );
};

export default CasioWatchPhoto;
