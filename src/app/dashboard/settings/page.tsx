"use client";

import { useEffect, useState } from "react";
import ModalCard, { DetailRow } from "@/components/ModalCard";
import { Avatar, LoadingOverlay } from "@mantine/core";
import { useAuth } from "@/context/AuthContext";
import { getAdminProfile, AdminProfile } from "@/utils/adminApi";
import { formatDisplayDate } from "@/utils/date";

function mapApprovalStatus(status: number | undefined): string {
  if (status === 1) return "Active";
  if (status === -1) return "Disabled";
  return "Pending";
}

function mapDesignation(type: string | undefined): string {
  if (!type) return "Admin";
  const normalized = type.toLowerCase();
  if (normalized === "admin") return "Admin";
  return type.charAt(0).toUpperCase() + type.slice(1);
}

const Profile = () => {
  const { user: authUser, getAccessToken, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      if (authLoading) return;

      const token = getAccessToken();
      if (!token) {
        setError("Not authenticated");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const admin = await getAdminProfile(token);
        setProfile(admin);
      } catch (err: any) {
        // Fall back to auth context if profile fetch fails
        if (authUser) {
          setProfile({
            id: authUser.id,
            email: authUser.email,
            name: authUser.name,
            type: authUser.type,
            approval_status: authUser.approval_status,
            date_created: authUser.date_created,
          });
        } else {
          setError(err?.message || "Failed to load profile");
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [authLoading, authUser, getAccessToken]);

  if (authLoading || loading) {
    return (
      <div style={{ position: "relative", minHeight: "320px" }}>
        <LoadingOverlay visible={true} />
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "#EF4444" }}>
        Error: {error}
      </div>
    );
  }

  const display = profile || authUser;

  return (
    <div>
      <div style={{ width: "70%", margin: "auto", border: "1px solid #EAEEF2", borderRadius: "20px" }}>
        <div style={{ background: "url('/maze-bg.svg') no-repeat left 32px center", height: "100px" }} />
        <div style={{ padding: "16px" }}>
          <ModalCard title="">
            <DetailRow label="USER ID" value={display?.id ? String(display.id) : "N/A"} />
          </ModalCard>
          <ModalCard title="">
            <DetailRow label="USER PHOTO">
              <Avatar
                src={null}
                size={80}
                radius="sm"
                color="violet"
              >
                {(display?.name || display?.email || "A").charAt(0).toUpperCase()}
              </Avatar>
            </DetailRow>
          </ModalCard>
          <ModalCard title="USER DETAILS">
            <DetailRow label="USER NAME" value={display?.name || "N/A"} />
            <DetailRow label="EMAIL" value={display?.email || "N/A"} />
            <DetailRow
              label="DATE JOINED"
              value={display?.date_created ? formatDisplayDate(display.date_created) : "N/A"}
            />
          </ModalCard>
          <ModalCard title="">
            <DetailRow label="DESIGNATION" value={mapDesignation(display?.type)} />
          </ModalCard>
          <ModalCard title="">
            <DetailRow
              label="USER STATUS"
              value={mapApprovalStatus(display?.approval_status)}
            />
          </ModalCard>
        </div>
      </div>
    </div>
  );
};

export default Profile;
