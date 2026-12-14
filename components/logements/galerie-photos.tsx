"use client";

import { useState } from "react";
import Image from "next/image";

export default function GaleriePhotos({ photos, titre }: { photos: string[]; titre: string }) {
  const [photoActive, setPhotoActive] = useState(0);
  const images = photos.length > 0 ? photos : ["/images/placeholders/logement-defaut.jpg"];

  return (
    <div>
      <div className="relative h-72 w-full overflow-hidden rounded-3xl bg-sable shadow-[0_16px_45px_rgba(37,51,46,0.12)] sm:h-96 md:h-[480px]">
        <Image src={images[photoActive]} alt={titre} fill className="object-cover" />
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
          {images.map((photo, index) => (
            <button
              key={photo + index}
              onClick={() => setPhotoActive(index)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all sm:h-20 sm:w-28 ${photoActive === index ? "border-argile" : "border-transparent"
                }`}
            >
              <Image src={photo} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}