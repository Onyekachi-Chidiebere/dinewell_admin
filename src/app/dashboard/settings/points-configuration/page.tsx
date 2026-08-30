"use client";

import { useEffect, useState } from "react";
import { usePlatformSettings } from "@/customHooks/usePlatformSettings";
import { LoadingOverlay } from "@mantine/core";

/** Always format with a dot decimal (never locale commas). */
function formatRate(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const num = typeof value === "number" ? value : Number(String(value).replace(",", "."));
  if (Number.isNaN(num)) return "";
  // Avoid scientific notation / floating noise for money-like rates
  return String(Number(num.toFixed(4)));
}

/** Accept "0.1" or "0,1" when saving. */
function parseRate(value: string): number {
  return Number(String(value).trim().replace(",", "."));
}

const PointsConfiguration = () => {
  const { settings, loading, saving, error, save, refresh } = usePlatformSettings();

  const [customerEarnRate, setCustomerEarnRate] = useState("");
  const [customerRedeemRate, setCustomerRedeemRate] = useState("");
  const [merchantBillingRate, setMerchantBillingRate] = useState("");
  const [debtLimitUsd, setDebtLimitUsd] = useState("");

  useEffect(() => {
    if (!settings) return;
    setCustomerEarnRate(formatRate(settings.customerEarnRate));
    setCustomerRedeemRate(formatRate(settings.customerRedeemRate));
    setMerchantBillingRate(formatRate(settings.merchantBillingRate));
    setDebtLimitUsd(formatRate(settings.debtLimitUsd));
  }, [settings]);

  const handleSave = async () => {
    await save({
      customerEarnRate: parseRate(customerEarnRate),
      customerRedeemRate: parseRate(customerRedeemRate),
      merchantBillingRate: parseRate(merchantBillingRate),
      debtLimitUsd: parseRate(debtLimitUsd),
    });
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 16px",
    borderRadius: "12px",
    border: "1px solid #EBEEFF",
    fontFamily: "var(--font-mulish)",
    fontSize: "14px",
    color: "#3D3C52",
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: "var(--font-red-hat-display)",
    fontSize: "12px",
    fontWeight: 600,
    color: "#828DA9",
    textTransform: "uppercase",
    marginBottom: "8px",
    display: "block",
  };

  if (loading && !settings) {
    return (
      <div style={{ position: "relative", minHeight: "400px" }}>
        <LoadingOverlay visible={true} />
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "#EF4444" }}>
        Error: {error}
        <div style={{ marginTop: "16px" }}>
          <button
            type="button"
            onClick={refresh}
            style={{
              background: "#5D47C1",
              color: "#fff",
              border: "none",
              borderRadius: "24px",
              padding: "8px 16px",
              cursor: "pointer",
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div
        style={{
          maxWidth: "720px",
          border: "1px solid #EBEEFF",
          borderRadius: "16px",
          background: "#fff",
          padding: "24px",
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-maven-pro)",
            fontSize: "18px",
            color: "#828DA9",
            margin: "0 0 8px",
          }}
        >
          GLOBAL POINTS & BILLING
        </h2>
        <p
          style={{
            fontFamily: "var(--font-mulish)",
            fontSize: "13px",
            color: "#828DA9",
            margin: "0 0 24px",
          }}
        >
          Customer rates control earn/redeem math. Merchant billing rate is what restaurants pay
          DineWell per issued point. Debt limit blocks issue and redeem when unpaid balance reaches
          the cap.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <label style={labelStyle}>Customer earn rate (points per $1 spent)</label>
            <input
              type="number"
              lang="en"
              min="0"
              step="0.01"
              value={customerEarnRate}
              onChange={(e) => setCustomerEarnRate(e.target.value)}
              style={fieldStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Customer redeem rate (points per $1 redeemed)</label>
            <input
              type="number"
              lang="en"
              min="0"
              step="0.01"
              value={customerRedeemRate}
              onChange={(e) => setCustomerRedeemRate(e.target.value)}
              style={fieldStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Merchant billing rate ($ per issued point)</label>
            <input
              type="number"
              lang="en"
              min="0"
              step="0.01"
              value={merchantBillingRate}
              onChange={(e) => setMerchantBillingRate(e.target.value)}
              style={fieldStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Global unpaid debt limit (USD)</label>
            <input
              type="number"
              lang="en"
              min="0"
              step="0.01"
              value={debtLimitUsd}
              onChange={(e) => setDebtLimitUsd(e.target.value)}
              style={fieldStyle}
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "28px" }}>
          <button
            type="button"
            onClick={refresh}
            disabled={loading || saving}
            style={{
              background: "#fff",
              border: "1px solid #D2D3F3",
              borderRadius: "24px",
              padding: "10px 20px",
              color: "#828DA9",
              cursor: "pointer",
              fontFamily: "var(--font-red-hat-display)",
              fontSize: "13px",
            }}
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            style={{
              background: saving ? "#9B87F6" : "#5D47C1",
              border: "none",
              borderRadius: "24px",
              padding: "10px 20px",
              color: "#fff",
              cursor: saving ? "not-allowed" : "pointer",
              fontFamily: "var(--font-red-hat-display)",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PointsConfiguration;
