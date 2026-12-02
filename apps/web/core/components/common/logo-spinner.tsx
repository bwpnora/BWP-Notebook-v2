/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { BrandLogo } from "./brand-logo";

export function LogoSpinner() {
  return (
    <div className="flex items-center justify-center">
      <BrandLogo className="h-10 w-auto animate-pulse sm:h-12" />
    </div>
  );
}
