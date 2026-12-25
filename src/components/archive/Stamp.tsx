export default function Stamp({
  size = 28,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`inline-flex items-stretch border-bone ${
        size >= 64 ? "border-2" : "border"
      } ${className}`}
      style={{ height: size }}
    >
      <span
        className="flex items-center font-extrabold leading-none tracking-[-0.04em] [font-stretch:112%]"
        style={{
          fontSize: Math.round(size * 0.625),
          paddingInline: Math.round(size * 0.18),
        }}
      >
        JN
      </span>
      <span
        className="bg-signal"
        style={{ width: Math.max(3, Math.round(size * 0.17)) }}
      />
    </span>
  );
}
