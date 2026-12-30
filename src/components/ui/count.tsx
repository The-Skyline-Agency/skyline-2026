/** A figure such as "100+" whose number a scroll timeline can count (`[data-count]`). Screen readers always get the final one. */
export function Count({ figure }: { figure: string }) {
  return (
    <>
      <span className="sr-only">{figure}</span>
      <span aria-hidden data-count={figure}>
        {figure}
      </span>
    </>
  );
}
