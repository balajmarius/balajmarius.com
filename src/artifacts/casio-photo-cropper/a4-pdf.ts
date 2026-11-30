const pointsPerMillimeter = 72 / 25.4;
const pageWidth = 210 * pointsPerMillimeter;
const pageHeight = 297 * pointsPerMillimeter;
const cropWidth = 20 * pointsPerMillimeter;
const cropHeight = 10 * pointsPerMillimeter;
const cropLeft = (pageWidth - cropWidth) / 2;
const cropBottom = (pageHeight - cropHeight) / 2;
const cropRight = cropLeft + cropWidth;
const cropTop = cropBottom + cropHeight;
const markGap = 0.75 * pointsPerMillimeter;
const markReach = 2.25 * pointsPerMillimeter;

const pdfNumber = (value: number) => value.toFixed(6);
const pdfPoint = (x: number, y: number) => `${pdfNumber(x)} ${pdfNumber(y)}`;

const cropMarks = [
  [cropLeft, cropBottom, -1, -1],
  [cropLeft, cropTop, -1, 1],
  [cropRight, cropBottom, 1, -1],
  [cropRight, cropTop, 1, 1],
]
  .map(([x, y, horizontal, vertical]) => {
    const horizontalStart = pdfPoint(x + horizontal * markGap, y);
    const horizontalEnd = pdfPoint(x + horizontal * markReach, y);
    const verticalStart = pdfPoint(x, y + vertical * markGap);
    const verticalEnd = pdfPoint(x, y + vertical * markReach);

    return `${horizontalStart} m ${horizontalEnd} l\n${verticalStart} m ${verticalEnd} l`;
  })
  .join("\n");

export const createA4PhotoPdf = (
  jpeg: Uint8Array,
  width: number,
  height: number,
  opacity = 1
): Blob => {
  const encoder = new TextEncoder();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let byteLength = 0;

  const write = (chunk: string | Uint8Array<ArrayBuffer>) => {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
    chunks.push(bytes);
    byteLength += bytes.byteLength;
  };

  const cropTransform = [cropWidth, 0, 0, cropHeight, cropLeft, cropBottom]
    .map(pdfNumber)
    .join(" ");
  const photoOpacity = pdfNumber(Math.min(1, Math.max(0, opacity)));
  const content = encoder.encode(
    `q\n/PhotoOpacity gs\n${cropTransform} cm\n/Photo Do\nQ\n0.6 G\n0.35 w\n${cropMarks}\nS\n`
  );

  const objects = [
    [
      "<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>",
    ],
    ["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"],
    [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfNumber(pageWidth)} ${pdfNumber(pageHeight)}] /Resources << /XObject << /Photo 5 0 R >> /ExtGState << /PhotoOpacity << /Type /ExtGState /ca ${photoOpacity} >> >> >> /Contents 4 0 R >>`,
    ],
    [`<< /Length ${content.byteLength} >>\nstream\n`, content, "\nendstream"],
    [
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>\nstream\n`,
      new Uint8Array(jpeg),
      "\nendstream",
    ],
  ];

  write("%PDF-1.6\n%\u00e2\u00e3\u00cf\u00d3\n");
  objects.forEach((object, index) => {
    offsets.push(byteLength);
    write(`${index + 1} 0 obj\n`);
    object.forEach(write);
    write("\nendobj\n");
  });

  const xrefOffset = byteLength;
  const entryCount = offsets.length + 1;
  write(`xref\n0 ${entryCount}\n0000000000 65535 f \n`);
  offsets.forEach((offset) => {
    write(`${String(offset).padStart(10, "0")} 00000 n \n`);
  });
  write(
    `trailer\n<< /Size ${entryCount} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return new Blob(chunks, { type: "application/pdf" });
};
