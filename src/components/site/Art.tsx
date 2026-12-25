"use client";

import Image, { type ImageProps } from "next/image";
import { artAt } from "@/lib/art";

const loader = ({ src, width }: { src: string; width: number }) => artAt(src, width);

/** next/image for the artwork in /public, picking from the ready-made sizes. Always pass `sizes`. */
export const Art = (props: ImageProps & { sizes: string }) => <Image {...props} alt={props.alt} loader={loader} />;
