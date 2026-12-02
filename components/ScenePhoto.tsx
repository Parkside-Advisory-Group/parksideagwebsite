import Image from "next/image";
import { preload } from "react-dom";
import { photoBlur } from "../lib/photo-blur";

type SceneName = "office-dusk" | "control-room-night" | "job-site-dawn" | "hero-plant-dusk";

/** A generated still. Pass an empty alt when the picture sits behind text. */
export function ScenePhoto({
  name,
  alt,
  width,
  height,
  className,
  priority = false,
  fill = false,
}: {
  name: SceneName;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  fill?: boolean;
}) {
  const widths = [800, 1600, 2400] as const;
  const avifSet = widths.map((item) => `/photos/${name}-${item}.avif ${item}w`).join(", ");
  const webpSet = widths.map((item) => `/photos/${name}-${item}.webp ${item}w`).join(", ");
  const sizes = fill ? "100vw" : "(max-width: 760px) 100vw, 80vw";
  if (priority) {
    preload(`/photos/${name}-800.avif`, {
      as: "image",
      fetchPriority: "high",
      imageSrcSet: avifSet,
      imageSizes: sizes,
    });
  }
  const image = fill ? (
    <Image src={`/photos/${name}-800.avif`} alt={alt} fill priority={priority} unoptimized sizes={sizes} placeholder="blur" blurDataURL={photoBlur[name]} />
  ) : (
    <Image src={`/photos/${name}-800.avif`} alt={alt} width={width} height={height} priority={priority} unoptimized sizes={sizes} placeholder="blur" blurDataURL={photoBlur[name]} />
  );
  return (
    <figure className={className}>
      <picture>
        <source type="image/avif" srcSet={avifSet} sizes={sizes} />
        <source type="image/webp" srcSet={webpSet} sizes={sizes} />
        {image}
      </picture>
    </figure>
  );
}
