export const lcdCrop = { x: 120, y: 140, width: 320, height: 160 } as const;
export const previewBounds = { x: 52.245, y: -10, width: 496, height: 448 };
export const handleHitSize = 24;

export type PhotoPlacement = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Point = { x: number; y: number };

const cropCenterX = lcdCrop.x + lcdCrop.width / 2;
const cropCenterY = lcdCrop.y + lcdCrop.height / 2;
const maxZoom = 8;
const exportWidth = 480;
const exportHeight = (exportWidth * lcdCrop.height) / lcdCrop.width;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const getCoverScale = (width: number, height: number) =>
  Math.max(lcdCrop.width / width, lcdCrop.height / height);

export const movePhoto = (
  placement: PhotoPlacement,
  deltaX: number,
  deltaY: number
): PhotoPlacement => ({
  ...placement,
  x: clamp(
    placement.x + deltaX,
    lcdCrop.x + lcdCrop.width - placement.width,
    lcdCrop.x
  ),
  y: clamp(
    placement.y + deltaY,
    lcdCrop.y + lcdCrop.height - placement.height,
    lcdCrop.y
  ),
});

export const getInitialPhotoPlacement = (
  imageWidth: number,
  imageHeight: number
): PhotoPlacement => {
  if (
    !Number.isFinite(imageWidth) ||
    !Number.isFinite(imageHeight) ||
    imageWidth <= 0 ||
    imageHeight <= 0
  ) {
    throw new RangeError("The photo must have positive dimensions.");
  }

  const scale = getCoverScale(imageWidth, imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;

  return {
    x: cropCenterX - width / 2,
    y: cropCenterY - height / 2,
    width,
    height,
  };
};

export const zoomPhoto = (
  placement: PhotoPlacement,
  factor: number,
  origin = { x: cropCenterX, y: cropCenterY },
  target = origin
): PhotoPlacement => {
  const coverScale = getCoverScale(placement.width, placement.height);
  const scale = clamp(factor, coverScale, coverScale * maxZoom);

  return movePhoto(
    {
      x: target.x + (placement.x - origin.x) * scale,
      y: target.y + (placement.y - origin.y) * scale,
      width: placement.width * scale,
      height: placement.height * scale,
    },
    0,
    0
  );
};

export const cropPhotoToJpeg = async (
  image: HTMLImageElement,
  placement: PhotoPlacement,
  mirrored: boolean
) => {
  const canvas = document.createElement("canvas");
  canvas.width = exportWidth;
  canvas.height = exportHeight;

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    throw new Error("The browser could not create the crop canvas.");
  }

  // Match the centered slice used by the SVG preview.
  const scale = Math.min(
    image.naturalWidth / placement.width,
    image.naturalHeight / placement.height
  );
  const frameWidth = placement.width * scale;
  const frameHeight = placement.height * scale;
  const sourceWidth = Math.min(frameWidth, lcdCrop.width * scale);
  const sourceHeight = Math.min(frameHeight, lcdCrop.height * scale);
  const cropX = clamp(
    (lcdCrop.x - placement.x) * scale,
    0,
    frameWidth - sourceWidth
  );
  const cropY = clamp(
    (lcdCrop.y - placement.y) * scale,
    0,
    frameHeight - sourceHeight
  );
  const sourceX =
    (image.naturalWidth - frameWidth) / 2 +
    (mirrored ? frameWidth - sourceWidth - cropX : cropX);
  const sourceY = (image.naturalHeight - frameHeight) / 2 + cropY;

  context.imageSmoothingQuality = "high";
  context.fillStyle = "white";
  context.fillRect(0, 0, exportWidth, exportHeight);
  if (mirrored) {
    context.translate(exportWidth, 0);
    context.scale(-1, 1);
  }
  context.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    exportWidth,
    exportHeight
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error("The browser could not encode the crop."));
        }
      },
      "image/jpeg",
      0.95
    );
  });

  return {
    jpeg: new Uint8Array(await blob.arrayBuffer()),
    width: exportWidth,
    height: exportHeight,
  };
};
