/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { cn } from "@plane/utils";
// assets
import imperialDalatLogo from "@/app/assets/brand/imperial-dalat-logo.png?url";
import imperialDalatMark from "@/app/assets/brand/imperial-dalat-mark.png?url";

export type TBrandLogoProps = {
  variant?: "full" | "mark";
  className?: string;
  alt?: string;
};

export function BrandLogo({ variant = "full", className, alt = "Imperial Dalat" }: TBrandLogoProps) {
  const src = variant === "mark" ? imperialDalatMark : imperialDalatLogo;

  return <img src={src} alt={alt} className={cn("h-9 w-auto object-contain", className)} />;
}
