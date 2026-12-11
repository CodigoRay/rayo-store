"use client";

import { useState } from "react";

export default function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const gallery = Array.from(new Set(images.filter((image) => image.startsWith("https://"))));
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = gallery[activeIndex] ?? gallery[0];

  if (!activeImage) {
    return <div className="product-main-image product-image-placeholder" role="img" aria-label={`Imagen no disponible de ${title}`} />;
  }

  return (
    <div className="product-gallery">
      <div
        className="product-main-image"
        role="img"
        aria-label={`Imagen ${activeIndex + 1} de ${title}`}
        style={{ backgroundImage: `url("${activeImage}")` }}
      />
      {gallery.length > 1 && (
        <div className="product-thumbnails" aria-label={`Galería de ${title}`}>
          {gallery.map((image, index) => (
            <button
              type="button"
              key={image + index}
              className={activeIndex === index ? "product-thumbnail active" : "product-thumbnail"}
              style={{ backgroundImage: `url("${image}")` }}
              aria-label={`Ver imagen ${index + 1} de ${title}`}
              aria-pressed={activeIndex === index}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
