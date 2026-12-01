import Image from "next/image";
import type { CSSProperties } from "react";

import books from "./books.json";
import styles from "./styles.module.css";

const referenceWidth = 444;
const asContainerWidth = (value: number) =>
  `${(value / referenceWidth) * 100}cqw`;

const BookshelfStack = () => (
  <div className={styles.viewport}>
    <ul className={styles.stack} role="list">
      {books.map((book) => (
        <li
          className={styles.book}
          key={book.title}
          style={
            {
              "--book-width": `${(book.width / referenceWidth) * 100}%`,
              "--book-height": asContainerWidth(book.height),
              "--cover-height": asContainerWidth(book.coverDisplayHeight),
              backgroundColor: book.backgroundColor,
              color: book.color,
            } as CSSProperties
          }
        >
          <div className={styles.details}>
            <span className={styles.author}>{book.author}</span>
            <span className={styles.title}>{book.title}</span>
          </div>
          {book.cover ? (
            <Image
              alt=""
              className={styles.cover}
              height={book.cover.height}
              loading="lazy"
              src={book.cover.src}
              width={book.cover.width}
            />
          ) : (
            <span className={styles.referenceCover} aria-hidden="true" />
          )}
        </li>
      ))}
    </ul>
  </div>
);

export default BookshelfStack;
