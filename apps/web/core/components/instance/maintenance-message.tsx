/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export function MaintenanceMessage() {
  return (
    <div className="flex flex-col gap-2.5">
      <h1 className="text-left text-18 font-semibold text-primary">
        &#x1F6A7; BWP Notebook đang bảo trì hoặc khởi động lại
      </h1>
      <span className="text-left text-14 font-medium text-secondary">
        Một số dịch vụ tạm thời chưa sẵn sàng. Vui lòng thử tải lại trang sau ít phút hoặc liên hệ bộ phận IT nếu sự cố
        vẫn tiếp diễn.
      </span>
    </div>
  );
}
