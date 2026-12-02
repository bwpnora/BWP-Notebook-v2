/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// assets
import bwCollectionDark from "@/app/assets/brand/bw-premier-collection-dark.png?url";
import bwCollectionLight from "@/app/assets/brand/bw-premier-collection-light.png?url";
import bwpPremierDark from "@/app/assets/brand/bwp-premier-dark.png?url";
import bwpPremierLight from "@/app/assets/brand/bwp-premier-light.png?url";
import imperialDalatLogo from "@/app/assets/brand/imperial-dalat-logo.png?url";

export function AuthFooter() {
  return (
    <div className="flex w-full flex-col items-center pt-6 pb-4">
      <div className="flex w-full max-w-2xl flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-12">
        <div className="flex items-center justify-center">
          <img
            src={bwCollectionLight}
            alt="BW Premier Collection by Best Western"
            className="block h-9 w-auto object-contain sm:h-10 dark:hidden"
          />
          <img
            src={bwCollectionDark}
            alt="BW Premier Collection by Best Western"
            className="hidden h-9 w-auto object-contain sm:h-10 dark:block"
          />
        </div>
        <div className="flex items-center justify-center">
          <img
            src={bwpPremierLight}
            alt="Best Western Premier"
            className="block h-8 w-auto object-contain sm:h-9 dark:hidden"
          />
          <img
            src={bwpPremierDark}
            alt="Best Western Premier"
            className="hidden h-8 w-auto object-contain sm:h-9 dark:block"
          />
        </div>
        <div className="flex items-center justify-center">
          <img src={imperialDalatLogo} alt="Imperial Dalat" className="h-11 w-auto object-contain sm:h-12" />
        </div>
      </div>
    </div>
  );
}
