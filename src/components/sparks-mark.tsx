export function SparksMark({ size = 48 }: { size?: number }) {
  return (
    <img
      src="/two-sparks.svg"
      alt=""
      width={size}
      height={size}
      className="shrink-0 -translate-y-px"
    />
  );
}
