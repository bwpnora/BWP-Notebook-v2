/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { cn, getCopyrightNoticeParts } from "@plane/utils";

export type TCopyrightFooterProps = {
  className?: string;
};

export function CopyrightFooter({ className }: TCopyrightFooterProps) {
  const { prefix, author } = getCopyrightNoticeParts();

  return (
    <footer
      className={cn(
        "mt-auto flex w-full shrink-0 items-center justify-center border-t border-subtle bg-transparent px-4 py-4 text-center sm:py-5",
        className
      )}
    >
      <p className="font-normal font-body text-13 leading-normal text-tertiary">
        {prefix}
        <span className="font-semibold text-secondary transition-colors duration-200 hover:text-primary">{author}</span>
      </p>
    </footer>
  );
}
