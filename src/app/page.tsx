import styles from "./page.module.css";

export default function Home() {
  return (
    <main className="grid min-h-svh place-content-center px-6 text-center">
      <h1 className={styles.title}>
        回响 <span lang="en">Echo Loop</span>
      </h1>
      <p className="mt-3 text-balance leading-[1.7]">
        读懂每次反馈，让下一条内容更有方向。
      </p>
    </main>
  );
}
