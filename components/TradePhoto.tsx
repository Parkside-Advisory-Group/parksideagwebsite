type TradePhotoProps = {
  name: "bench" | "wrenches" | "van";
  alt: string;
  width: number;
  height: number;
  className?: string;
};

/** A graded, licensed photograph. Width and height are the file's pixel size. */
export function TradePhoto({ name, alt, width, height, className }: TradePhotoProps) {
  return (
    <figure className={className ? `trade-photo ${className}` : "trade-photo"}>
      <picture>
        <source srcSet={`/photos/${name}.avif`} type="image/avif" />
        <img
          src={`/photos/${name}.webp`}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
        />
      </picture>
    </figure>
  );
}
