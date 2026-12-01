import styles from "./styles.module.css";

const captureCount = 470;

const modifiedOn = (day: number, time: string) => ({
  dateTime: `2025-12-${day}T${time}`,
  label: `${day} December 2025 at ${time}`,
});

const laterEdits = [
  { id: 13, modified: modifiedOn(22, "11:39") },
  { id: 239, modified: modifiedOn(21, "17:55") },
];

// The opening batch matches the screenshot. Earlier minutes are illustrative.
const conversionBatches = [
  [446, "21:01"],
  [392, "21:00"],
  [321, "20:59"],
  [264, "20:58"],
  [199, "20:57"],
  [115, "20:56"],
  [67, "20:55"],
  [25, "20:54"],
] as const;

const laterEditIds = new Set(laterEdits.map(({ id }) => id));
const captures = [
  ...laterEdits,
  ...Array.from({ length: captureCount }, (_, index) => captureCount - index)
    .filter((id) => !laterEditIds.has(id))
    .map((id) => {
      const batch = conversionBatches.find(([firstId]) => id >= firstId);

      return { id, modified: modifiedOn(20, batch?.[1] ?? "20:53") };
    }),
];

const BookshelfDataset = () => (
  <div className={styles.window}>
    <div className={styles.titleBar}>
      <span className={styles.windowLights} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className={styles.title}>dataset</span>
      <span className={styles.count}>{captureCount} files</span>
    </div>

    <div
      className={styles.scrollArea}
      role="region"
      aria-label="Dataset files"
      tabIndex={0}
    >
      <table className={styles.files} aria-label="Bookshelf photo dataset">
        <thead>
          <tr>
            <th scope="col">File name</th>
            <th scope="col">Modified</th>
          </tr>
        </thead>
        <tbody>
          {captures.map(({ id, modified }, index) => (
            <tr key={id}>
              <td>
                <span className={styles.file}>
                  <span
                    aria-hidden="true"
                    className={styles.thumbnail}
                    data-palette={index % 8}
                  />
                  {id}.jpg
                </span>
              </td>
              <td>
                <time dateTime={modified.dateTime}>{modified.label}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default BookshelfDataset;
