import { PlusIcon } from "./Icons";
import styles from "./Accordion.module.css";

/** Questions that open to show the answer. Built on the browser's own <details>, so it works with the keyboard and without JavaScript. */
export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className={styles.list}>
      {items.map((item) => (
        <details className={styles.item} key={item.question}>
          <summary className={styles.summary}>
            {item.question}
            <span aria-hidden="true" className={styles.icon}>
              <PlusIcon size={14} />
            </span>
          </summary>
          <p className={styles.answer}>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
