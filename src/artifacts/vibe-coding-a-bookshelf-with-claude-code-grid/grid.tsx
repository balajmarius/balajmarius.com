import Image from "next/image";

import styles from "./styles.module.css";

const covers = [
  { slug: "the-stranger", title: "The Stranger", width: 254 },
  { slug: "cronica-vietii-mele", title: "Cronica vieții mele", width: 260 },
  { slug: "psychopolitics", title: "Psychopolitics", width: 262 },
  {
    slug: "micul-dejun-al-campionilor",
    title: "Breakfast of Champions",
    width: 264,
  },
  { slug: "sexus", title: "Sexus", width: 259 },
  {
    slug: "stapanul-inelelor-cele-doua-turnuri",
    title: "The Two Towers",
    width: 267,
  },
];

const BookshelfGrid = () => (
  <div className={styles.viewport}>
    <ul className={styles.grid} role="list">
      {covers.map(({ slug, title, width }) => (
        <li key={slug}>
          <Image
            alt={title}
            className={styles.cover}
            height={400}
            src={`/images/bookshelf/${slug}@2x.webp`}
            width={width}
          />
        </li>
      ))}
    </ul>
  </div>
);

export default BookshelfGrid;
