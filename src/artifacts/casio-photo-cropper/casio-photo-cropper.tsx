"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { SvgIcon } from "@/components/svg-icon";
import {
  CropAdjustments,
  CropPreview,
} from "@/artifacts/casio-photo-cropper/crop-preview";
import { createA4PhotoPdf } from "@/artifacts/casio-photo-cropper/a4-pdf";
import {
  cropPhotoToJpeg,
  getInitialPhotoPlacement,
  movePhoto,
  zoomPhoto,
} from "@/artifacts/casio-photo-cropper/photo-crop";
import defaultPhoto from "@/artifacts/casio-photo-cropper/golden-gate-asce.webp";
import styles from "@/artifacts/casio-photo-cropper/styles.module.css";

const actionButtonClassName =
  "group flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-2 ease-in";

const loadPhoto = async (source: string) => {
  const photo = new Image();
  photo.src = source;
  await photo.decode();
  return photo;
};

const FileArrow = ({ upload = false }: { upload?: boolean }) => (
  <SvgIcon
    size="small"
    className={upload ? "text-blue-500 group-hover:text-inherit" : undefined}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path
      d={
        upload ? "M8 10V3m-2.5 2.5L8 3l2.5 2.5" : "M8 3v7m-2.5-2.5L8 10l2.5-2.5"
      }
    />
    <path d="M3 9.5v2.75c0 .4.35.75.75.75h8.5c.4 0 .75-.35.75-.75V9.5" />
  </SvgIcon>
);

const CasioPhotoCropper = () => {
  const input = useRef<HTMLInputElement>(null);
  const pendingUpload = useRef<string | null>(null);
  const loadedPhoto = useRef<HTMLImageElement | null>(null);
  const [photoUrl, setPhotoUrl] = useState(defaultPhoto.src);
  const [placement, setPlacement] = useState(() => {
    const framing = getInitialPhotoPlacement(
      (defaultPhoto.height * 9) / 8,
      defaultPhoto.height
    );
    return movePhoto(zoomPhoto(framing, 1.08), 3, -10);
  });
  const [opacity, setOpacity] = useState(70);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const mirrored = photoUrl === defaultPhoto.src;

  useEffect(
    () => () => {
      if (pendingUpload.current) {
        URL.revokeObjectURL(pendingUpload.current);
        pendingUpload.current = null;
      }
      if (loadedPhoto.current) {
        URL.revokeObjectURL(loadedPhoto.current.src);
        loadedPhoto.current = null;
      }
    },
    []
  );

  const replacePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) {
      return;
    }

    const url = URL.createObjectURL(file);
    if (pendingUpload.current) {
      URL.revokeObjectURL(pendingUpload.current);
    }
    pendingUpload.current = url;
    setError("");

    try {
      const photo = await loadPhoto(url);
      if (pendingUpload.current !== url) {
        return;
      }
      const nextPlacement = getInitialPhotoPlacement(
        photo.naturalWidth,
        photo.naturalHeight
      );
      if (loadedPhoto.current) {
        URL.revokeObjectURL(loadedPhoto.current.src);
      }
      pendingUpload.current = null;
      loadedPhoto.current = photo;
      setPhotoUrl(url);
      setPlacement(nextPlacement);
    } catch {
      if (pendingUpload.current === url) {
        pendingUpload.current = null;
        URL.revokeObjectURL(url);
        setError("Could not open this photo. Try a JPEG, PNG, or WebP image.");
      }
    }
  };

  const downloadCutout = async () => {
    setDownloading(true);
    setError("");
    try {
      const photo = loadedPhoto.current ?? (await loadPhoto(photoUrl));
      const crop = await cropPhotoToJpeg(photo, placement, mirrored);
      const pdf = createA4PhotoPdf(
        crop.jpeg,
        crop.width,
        crop.height,
        opacity / 100
      );
      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = url;
      link.download = "casio-f91w-cutout.pdf";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Could not create the PDF. Try downloading the cutout again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={styles.artifact}>
      <div className={styles.panel}>
        <CropPreview
          photoUrl={photoUrl}
          placement={placement}
          mirrored={mirrored}
          opacity={opacity}
          onPlacementChange={setPlacement}
          onOpacityChange={setOpacity}
        />
        <CropAdjustments onPlacementChange={setPlacement} />
        <div className={styles.actions}>
          <input
            ref={input}
            type="file"
            accept="image/*"
            onChange={replacePhoto}
            hidden
          />
          <button
            type="button"
            className={`${actionButtonClassName} bg-white text-gray-600 inset-ring inset-ring-blue-100 transition-[color,background-color,box-shadow] hover:bg-blue-500 hover:text-white hover:inset-ring-blue-500 forced-colors:outline`}
            onClick={() => input.current?.click()}
          >
            Replace photo
            <FileArrow upload />
          </button>
          <button
            type="button"
            className={`${actionButtonClassName} bg-blue-500 text-white transition-colors`}
            onClick={downloadCutout}
            disabled={downloading}
            aria-label="Download cutout as A4 PDF"
          >
            {downloading ? "Preparing PDF…" : "Download cutout"}
            <FileArrow />
          </button>
        </div>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>
      <p className={styles.caption}>Make your own cutout.</p>
    </div>
  );
};

export default CasioPhotoCropper;
