"use client";

import { useEffect, useState } from "react";
import { useTitle } from "@/context/TitleContext";
import { usePayments } from "@/customHooks/usePayments";
import Table from "@/components/Table";
import { LoadingOverlay } from "@mantine/core";
import Modal from "@/components/Modal";
import ModalCard, { DetailRow } from "@/components/ModalCard";
import { formatDisplayDate, formatDisplayDateTime } from "@/utils/date";

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const isFailed = status === "failed";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "4px 8px",
        borderRadius: "12px",
        backgroundColor: isFailed ? "rgba(239, 68, 68, 0.1)" : "rgba(16, 185, 129, 0.1)",
        color: isFailed ? "#EF4444" : "#10B981",
        fontFamily: "var(--font-mulish)",
        fontSize: "12px",
        fontWeight: 700,
        textTransform: "uppercase",
      }}
    >
      {status}
    </span>
  );
};

const PaymentsPage = () => {
  const { setTitle } = useTitle();
  const { data, loading, error, fetchPayments } = usePayments();
  const [activeFilter, setActiveFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selected, setSelected] = useState<Record<string, any> | null>(null);
  const resultsPerPage = 10;

  useEffect(() => {
    setTitle("Payments");
  }, [setTitle]);

  const analytics = data
    ? [
        { key: "all", label: "All Charges", count: data.statistics.all },
        { key: "completed", label: "Successful", count: data.statistics.completed },
        { key: "failed", label: "Failed", count: data.statistics.failed },
      ]
    : [
        { key: "all", label: "All Charges", count: 0 },
        { key: "completed", label: "Successful", count: 0 },
        { key: "failed", label: "Failed", count: 0 },
      ];

  const tableTitle = analytics.find((item) => item.key === activeFilter)?.label;
  const headers = [
    "S/N",
    "RESTAURANT",
    "AMOUNT",
    "POINTS",
    "STATUS",
    "CARD",
    "DATE",
    "ACTIONS",
  ];

  const pageOffset =
    ((data?.pagination.currentPage || currentPage) - 1) *
    (data?.pagination.itemsPerPage || resultsPerPage);

  const tableData = data
    ? data.payments.map((payment, index) => ({
        "S/N": String(pageOffset + index + 1).padStart(2, "0"),
        RESTAURANT: payment.restaurantName || "Unknown",
        AMOUNT: `$${Number(payment.amount).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`,
        POINTS: payment.pointsIssued.toLocaleString(),
        STATUS: payment.status,
        CARD: payment.cardLast4
          ? `${payment.cardBrand || "card"} ****${payment.cardLast4}`
          : "N/A",
        DATE: formatDisplayDate(payment.paymentDate),
        "PAYMENT ID": String(payment.id),
        "STRIPE ID": payment.stripePaymentIntentId || "N/A",
        DESCRIPTION: payment.description || "N/A",
        "ERROR MESSAGE": payment.errorMessage || "N/A",
        "FULL DATE": formatDisplayDateTime(payment.paymentDate),
      }))
    : [];

  const renderCell = (header: string, value: any, row: Record<string, any>) => {
    if (header === "STATUS") {
      return <StatusBadge status={String(value)} />;
    }
    if (header === "ACTIONS") {
      return (
        <span
          onClick={() => {
            setSelected(row);
            setIsModalOpen(true);
          }}
          style={{ cursor: "pointer", color: "#828DA9" }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="6" r="1.5" fill="currentColor" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            <circle cx="12" cy="18" r="1.5" fill="currentColor" />
          </svg>
        </span>
      );
    }
    if (header === "S/N") {
      return <span style={{ fontWeight: 600, color: "#5D47C1" }}>{value}</span>;
    }
    return value;
  };

  const tabs = [
    {
      name: "Details",
      content: (
        <div style={{ padding: "0 16px" }}>
          <ModalCard title="">
            <DetailRow label="PAYMENT ID" value={selected?.["PAYMENT ID"] || "N/A"} />
          </ModalCard>
          <ModalCard title="CHARGE">
            <DetailRow label="RESTAURANT" value={selected?.RESTAURANT || "N/A"} />
            <DetailRow label="AMOUNT" value={selected?.AMOUNT || "N/A"} />
            <DetailRow label="POINTS COVERED" value={selected?.POINTS || "0"} />
            <DetailRow label="STATUS" value={selected?.STATUS || "N/A"} />
            <DetailRow label="CARD" value={selected?.CARD || "N/A"} />
          </ModalCard>
          <ModalCard title="META">
            <DetailRow label="DATE" value={selected?.["FULL DATE"] || "N/A"} />
            <DetailRow label="STRIPE ID" value={selected?.["STRIPE ID"] || "N/A"} />
            <DetailRow label="DESCRIPTION" value={selected?.DESCRIPTION || "N/A"} />
            <DetailRow label="ERROR" value={selected?.["ERROR MESSAGE"] || "N/A"} />
          </ModalCard>
        </div>
      ),
    },
  ];

  if (loading && !data) {
    return (
      <div style={{ padding: "0 32px", position: "relative", minHeight: "400px" }}>
        <LoadingOverlay visible={true} />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div style={{ padding: "0 32px" }}>
        <div style={{ textAlign: "center", padding: "40px", color: "#EF4444" }}>
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "0 32px" }}>
      {data && (
        <div
          style={{
            marginBottom: "12px",
            fontFamily: "var(--font-red-hat-display)",
            color: "#828DA9",
            fontSize: "14px",
          }}
        >
          Total collected:{" "}
          <strong style={{ color: "#3D3C52" }}>
            $
            {Number(data.statistics.totalCollected).toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </strong>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={{
          title: selected?.RESTAURANT || "Payment",
          status: selected?.STATUS === "failed" ? "SUSPENDED" : "ACTIVE",
          tabs,
        }}
      />

      <Table
        title={tableTitle}
        analytics={analytics}
        headers={headers}
        data={tableData}
        renderCell={renderCell}
        activeAnalyticsKey={activeFilter}
        onAnalyticsItemClick={async (key) => {
          setActiveFilter(key);
          setCurrentPage(1);
          await fetchPayments(1, resultsPerPage, key);
        }}
        pagination={{
          small: false,
          currentPage: data?.pagination.currentPage || currentPage,
          totalPages: data?.pagination.totalPages || 1,
          totalResults: data?.pagination.totalItems || 0,
          resultsPerPage: data?.pagination.itemsPerPage || resultsPerPage,
          onPageChange: async (page: number) => {
            setCurrentPage(page);
            await fetchPayments(page, resultsPerPage, activeFilter);
          },
        }}
      />
    </div>
  );
};

export default PaymentsPage;
