"use client";

import { useEffect, useState } from "react";
import { useTitle } from "@/context/TitleContext";
import { usePlatformSettings } from "@/customHooks/usePlatformSettings";
import { LoadingOverlay } from "@mantine/core";

const PointsConfiguration = () => {
  const { setTitle } = useTitle();
  const { settings, loading, saving, error, save, refresh } = usePlatformSettings();

  const [customerEarnRate, setCustomerEarnRate] = useState("");
  const [customerRedeemRate, setCustomerRedeemRate] = useState("");
  const [merchantBillingRate, setMerchantBillingRate] = useState("");
  const [debtLimitUsd, setDebtLimitUsd] = useState("");

  useEffect(() => {
    setTitle("Points Configuration");
  }, [setTitle]);

  useEffect(() => {
    if (!settings) return;
    setCustomerEarnRate(String(settings.customerEarnRate));
    setCustomerRedeemRate(String(settings.customerRedeemRate));
    setMerchantBillingRate(String(settings.merchantBillingRate));
    setDebtLimitUsd(String(settings.debtLimitUsd));
  }, [settings]);

  const handleSave = async () => {
    await save({
      customerEarnRate: Number(customerEarnRate),
      customerRedeemRate: Number(customerRedeemRate),
      merchantBillingRate: Number(merchantBillingRate),
      debtLimitUsd: Number(debtLimitUsd),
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
      <div style={{ padding: "0 32px", position: "relative", minHeight: "400px" }}>
        <LoadingOverlay visible={true} />
      </div>
    );
  }

  if (error && !settings) {
    return (
      <div style={{ padding: "0 32px" }}>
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
      </div>
    );
  }

  return (
    <div style={{ padding: "0 32px 40px" }}>
      <div
        style={{
          maxWidth: "720px",
          margin: "0 auto",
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
