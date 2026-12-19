import Image, { type ImageProps } from "next/image";

type AppImageProps = Omit<ImageProps, "src" | "alt" | "unoptimized"> & {
  src: string;
  alt: string;
  /** Decorative images keep an empty alt and are hidden from assistive tech. */
  decorative?: boolean;
  unoptimized?: boolean;
};

/**
 * Thin wrapper around next/image.
 * Draft previews point at browser blob URLs, which the image optimiser cannot
 * fetch, so those are rendered unoptimised automatically.
 */
export function AppImage({
  src,
  alt,
  decorative = false,
  unoptimized = false,
  ...props
}: AppImageProps) {
  const inline = src.startsWith("blob:") || src.startsWith("data:");
  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      aria-hidden={decorative ? true : undefined}
      unoptimized={unoptimized || inline}
      {...props}
    />
  );
}
