import Image from "next/image";

import { cn } from "@/lib/utils/cn";

import type { BlogImage } from "@/features/cms-content/blog-page-types";

type BlogMediaProps = {
  image: BlogImage;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/**
 * Fills its positioned parent with a CMS cover. One `<Image>` when both
 * breakpoints share an asset; otherwise the mWeb asset below `md`.
 * Covers sit next to their story title, so they are decorative (`alt=""`).
 */
export default function BlogMedia({
  image,
  sizes,
  priority = false,
  className,
}: Readonly<BlogMediaProps>) {
  const imageClass = cn("object-cover", className);

  if (image.src === image.srcMobile) {
    return (
      <Image
        src={image.src}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className={imageClass}
      />
    );
  }

  return (
    <>
      <Image
        src={image.srcMobile}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className={cn(imageClass, "md:hidden")}
      />
      <Image
        src={image.src}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className={cn(imageClass, "hidden md:block")}
      />
    </>
  );
}
