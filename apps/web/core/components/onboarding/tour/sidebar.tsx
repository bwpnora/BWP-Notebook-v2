/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// plane imports
import { useTranslation } from "@plane/i18n";
import { CycleIcon, ModuleIcon, PageIcon, ViewsIcon, WorkItemsIcon } from "@plane/propel/icons";
import type { ISvgIcons } from "@plane/propel/icons";
// types
import type { TTourSteps } from "./root";

const sidebarOptions = [
  {
    key: "work-items" as const,
    labelKey: "onboarding.tour.steps.work_items.sidebar" as const,
    Icon: WorkItemsIcon,
  },
  {
    key: "cycles" as const,
    labelKey: "onboarding.tour.steps.cycles.sidebar" as const,
    Icon: CycleIcon,
  },
  {
    key: "modules" as const,
    labelKey: "onboarding.tour.steps.modules.sidebar" as const,
    Icon: ModuleIcon,
  },
  {
    key: "views" as const,
    labelKey: "onboarding.tour.steps.views.sidebar" as const,
    Icon: ViewsIcon,
  },
  {
    key: "pages" as const,
    labelKey: "onboarding.tour.steps.pages.sidebar" as const,
    Icon: PageIcon,
  },
] satisfies {
  key: TTourSteps;
  labelKey: string;
  Icon: React.FC<ISvgIcons>;
}[];

type Props = {
  step: TTourSteps;
  setStep: React.Dispatch<React.SetStateAction<TTourSteps>>;
};

export function TourSidebar({ step, setStep }: Props) {
  const { t } = useTranslation();

  return (
    <div className="col-span-3 hidden bg-surface-2 p-8 lg:block">
      <h3 className="text-16 font-medium">
        {t("onboarding.tour.sidebar_heading_line1")}
        <br />
        {t("onboarding.tour.sidebar_heading_line2")}
      </h3>
      <div className="mt-8 space-y-5">
        {sidebarOptions.map((option) => (
          <button
            key={option.key}
            type="button"
            className={`flex w-full cursor-pointer items-center gap-2 border-l-[3px] py-0.5 pr-2 pl-3 text-left text-13 font-medium ${
              step === option.key ? "border-accent-strong text-accent-primary" : "border-transparent text-secondary"
            }`}
            onClick={() => setStep(option.key)}
          >
            <option.Icon className="h-4 w-4" aria-hidden="true" />
            {t(option.labelKey)}
          </button>
        ))}
      </div>
    </div>
  );
}
