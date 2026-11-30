export function GraniteMark({ size = 48 }: { size?: number }) {
  return (
    <img
      src="/granite.svg"
      alt=""
      width={size}
      height={size}
      className="shrink-0 -translate-y-px"
    />
  );
}
