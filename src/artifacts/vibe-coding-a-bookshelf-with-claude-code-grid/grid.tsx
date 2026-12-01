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
  { slug: "ways-of-seeing", title: "Ways of Seeing", width: 256 },
  { slug: "omul-din-viitor", title: "Omul din viitor", width: 260 },
  { slug: "aleph", title: "Aleph", width: 310 },
  { slug: "exalare", title: "Exalare", width: 273 },
  { slug: "factfulness", title: "Factfulness", width: 261 },
  { slug: "cosmos", title: "Cosmos", width: 259 },
  { slug: "mitul-lui-sisif", title: "Mitul lui Sisif", width: 259 },
  { slug: "simulacre-si-simulare", title: "Simulacre și simulare", width: 223 },
  { slug: "sapiens", title: "Sapiens", width: 268 },
  { slug: "strainul", title: "Străinul", width: 262 },
  {
    slug: "societatea-spectacolului",
    title: "Societatea spectacolului",
    width: 250,
  },
  {
    slug: "fata-si-reversul-nunta-mitul-lui-sisif-omul-revoltat-vara",
    title: "Fața și reversul, Nunta, Mitul lui Sisif, Omul revoltat, Vara",
    width: 261,
  },
];

const BookshelfGrid = () => (
  <div className={styles.viewport}>
    <div
      aria-label="Scrollable book cover grid"
      className={styles.scrollArea}
      role="region"
      tabIndex={0}
    >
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
  </div>
);

export default BookshelfGrid;
