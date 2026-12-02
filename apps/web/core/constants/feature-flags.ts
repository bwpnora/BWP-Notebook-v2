/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

/**
 * Toggle for the standalone Member Portal (`/:workspaceSlug/create-task`).
 * Kept disabled by default until needed again; set VITE_ENABLE_CREATE_TASK_PORTAL=1
 * or change this fallback to `true` to re-enable.
 */
export const ENABLE_CREATE_TASK_PORTAL = process.env.VITE_ENABLE_CREATE_TASK_PORTAL === "1";
