"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import CMSCard from "@/components/cms/CMSCard";
import FormField from "@/components/cms/FormField";
import SettingsRow from "@/components/cms/settings/SettingsRow";
import type { SettingsForm } from "@/components/cms/settings/useSettingsForm";
import ToggleSwitch from "@/components/cms/ToggleSwitch";
import IconButton from "@/components/cms/ui/IconButton";

export default function AnalyticsSection({ form }: { form: SettingsForm }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <CMSCard title="Analytics" description="Google Analytics 4 visitor tracking." flush>
      <SettingsRow title="Enable tracking" description="Adds the Google tag to the public site.">
        <ToggleSwitch
          size="sm"
          ariaLabel="Enable Google Analytics"
          checked={form.analyticsEnabled}
          onChange={form.setAnalyticsEnabled}
        />
      </SettingsRow>
      <div className="border-t border-border-custom p-5">
        <div className="max-w-sm">
          <FormField
            label="Measurement ID"
            type={revealed ? "text" : "password"}
            value={form.ga4MeasurementId}
            placeholder="G-XXXXXXXXXX"
            onChange={(e) => form.setGa4MeasurementId(e.target.value)}
            rightAction={
              <IconButton
                label={revealed ? "Hide measurement ID" : "Show measurement ID"}
                icon={revealed ? <EyeOff size={15} /> : <Eye size={15} />}
                onClick={() => setRevealed((value) => !value)}
              />
            }
          />
        </div>
      </div>
    </CMSCard>
  );
}
