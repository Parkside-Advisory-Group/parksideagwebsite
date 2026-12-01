type TradePhotoProps = {
  name: "bench" | "wrenches" | "van" | "hero";
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
};

/** A graded, licensed photograph. Width and height are the file's pixel size. */
export function TradePhoto({ name, alt, width, height, className, priority = false }: TradePhotoProps) {
  return (
    <figure className={className ? `trade-photo ${className}` : "trade-photo"}>
      <picture>
        <source srcSet={`/photos/${name}.avif`} type="image/avif" />
        <img
          src={`/photos/${name}.webp`}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
        />
      </picture>
    </figure>
  );
}
