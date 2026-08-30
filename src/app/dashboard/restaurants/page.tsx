"use client";

import { useEffect, useState } from "react";
import { useTitle } from "@/context/TitleContext";
import { useRestaurants } from "@/customHooks/useRestaurants";
import Table from "@/components/Table";
import { Avatar, LoadingOverlay } from '@mantine/core';
import Modal, { ModalAction } from '@/components/Modal';
import ModalBreadCrumb from '@/components/ModalBreadCrumb';
import ModalCard, { DetailRow } from '@/components/ModalCard';
import UsersTab from '@/components/UsersTab';
import Graph from "@/components/Graph";
import fileIcon from '@/assets/svg/file.svg';
import { formatDisplayDate } from '@/utils/date';

interface User {
    id: string;
    name: string;
    email: string;
    role: 'SUPER ADMIN' | 'ADMIN' | 'SUPPORT' | 'MANAGER' | 'STAFF' | 'INTERN';
    activeStatus: string;
}

const StatusIndicator: React.FC<{ status: 'ACTIVE' | 'PENDING' | 'SUSPENDED' }> = ({ status }) => {
    const statusStyles = {
        ACTIVE: {
            color: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
        },
        PENDING: {
            color: '#828DA9',
            backgroundColor: 'rgba(130, 141, 169, 0.1)',
        },
        SUSPENDED: {
            color: '#EF4444',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
        },
    };

    const style = statusStyles[status] || statusStyles.PENDING;

    return (
        <div
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 8px',
                borderRadius: '12px',
                backgroundColor: style.backgroundColor,
                color: style.color,
                fontFamily: 'var(--font-mulish)',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
            }}
        >
            <span
                style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: style.color,
                }}
            ></span>
            {status}
        </div>
    );
};

const Restaurants = () => {
    const { setTitle, setAction, setActionText } = useTitle();
    const {
        data,
        loading,
        error,
        fetchRestaurants,
        getRestaurantDetails,
        approveRestaurant,
        disableRestaurant,
        approvingId,
        disablingId,
        detailsLoading,
        detailsError,
        statusFilter,
        setStatusFilter,
    } = useRestaurants();
    const [currentPage, setCurrentPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRestaurant, setSelectedRestaurant] = useState<Record<string, any> | null>(null);
    const [selectedRestaurantDetails, setSelectedRestaurantDetails] = useState<any>(null);
    const resultsPerPage = 10;

    useEffect(() => {
        setTitle("Restaurants");
        setActionText("New Restaurant");
        setAction(() => ()=> console.log("New Restaurant clicked!"));
    }, [setTitle, setAction, setActionText]);

    const handleRestaurantSelect = async (row: Record<string, any>) => {
        setSelectedRestaurant(row);
        setIsModalOpen(true);
        
        // Fetch detailed restaurant information
        const restaurantId = parseInt(row['RESTAURANT ID']);
        if (restaurantId) {
            const details = await getRestaurantDetails(restaurantId);
            setSelectedRestaurantDetails(details);
        }
    };

    const selectedRestaurantId = parseInt(selectedRestaurant?.['RESTAURANT ID'] || '', 10);
    const selectedStatus = selectedRestaurant?.['STATUS'] as string | undefined;
    const isActionLoading =
        !!selectedRestaurantId &&
        (approvingId === selectedRestaurantId || disablingId === selectedRestaurantId);

    const modalStatus =
        selectedStatus === 'DISABLED'
            ? 'SUSPENDED'
            : (selectedStatus as 'ACTIVE' | 'PENDING' | 'SUSPENDED' | undefined) || 'PENDING';

    const restaurantActions: ModalAction[] = [];

    if (selectedStatus === 'PENDING' || selectedStatus === 'DISABLED') {
        restaurantActions.push({
            id: 'approve',
            label:
                selectedStatus === 'DISABLED'
                    ? isActionLoading && approvingId === selectedRestaurantId
                        ? 'Reactivating...'
                        : 'Reactivate restaurant'
                    : isActionLoading && approvingId === selectedRestaurantId
                        ? 'Approving...'
                        : 'Approve restaurant',
            tone: 'success',
            disabled: isActionLoading,
            onClick: async () => {
                if (!selectedRestaurantId) return;
                const ok = await approveRestaurant(selectedRestaurantId);
                if (ok) {
                    setSelectedRestaurant((prev) =>
                        prev ? { ...prev, STATUS: 'ACTIVE' } : prev
                    );
                }
            },
        });
    }

    if (selectedStatus === 'PENDING' || selectedStatus === 'ACTIVE') {
        restaurantActions.push({
            id: 'disable',
            label:
                isActionLoading && disablingId === selectedRestaurantId
                    ? 'Disabling...'
                    : 'Disable restaurant',
            tone: 'danger',
            disabled: isActionLoading,
            onClick: async () => {
                if (!selectedRestaurantId) return;
                const ok = await disableRestaurant(selectedRestaurantId);
                if (ok) {
                    setSelectedRestaurant((prev) =>
                        prev ? { ...prev, STATUS: 'DISABLED' } : prev
                    );
                }
            },
        });
    }

    const analytics = data ? [
        { key: 'all', label: 'All Restaurants', count: data.statistics.all },
        { key: 'active', label: 'Active Restaurants', count: data.statistics.active },
        { key: 'pending', label: 'Pending Restaurants', count: data.statistics.pending },
        { key: 'disabled', label: 'Disabled Restaurants', count: data.statistics.disabled },
        { key: 'over_limit', label: 'Over Limit', count: data.statistics.over_limit || 0 },
        { key: 'no_card', label: 'No Card', count: data.statistics.no_card || 0 },
        { key: 'payment_failed', label: 'Payment Failed', count: data.statistics.payment_failed || 0 },
    ] : [
        { key: 'all', label: 'All Restaurants', count: 0 },
        { key: 'active', label: 'Active Restaurants', count: 0 },
        { key: 'pending', label: 'Pending Restaurants', count: 0 },
        { key: 'disabled', label: 'Disabled Restaurants', count: 0 },
        { key: 'over_limit', label: 'Over Limit', count: 0 },
        { key: 'no_card', label: 'No Card', count: 0 },
        { key: 'payment_failed', label: 'Payment Failed', count: 0 },
    ];

    const tableTitle = analytics.find((item) => item.key === statusFilter)?.label ;
    const headers = ['S/N', 'RESTAURANT NAME', 'RESTAURANT ID', 'LOCATION', 'STATUS', 'FLAGS', 'ACTIONS'];

    const pageOffset = ((data?.pagination.currentPage || currentPage) - 1) * (data?.pagination.itemsPerPage || resultsPerPage);

    const tableData = data ? data.restaurants.map((restaurant, index) => ({
        'S/N': String(pageOffset + index + 1).padStart(2, '0'),
        'RESTAURANT NAME': restaurant.name,
        'RESTAURANT ID': restaurant.id.toString(),
        'LOCATION': restaurant.location,
        'STATUS': restaurant.status.toUpperCase(),
        'FLAGS': (restaurant.flags || []).join(', ') || '—',
        'EMAIL': restaurant.email,
        'PHONE': restaurant.phone,
        'DATE CREATED': formatDisplayDate(restaurant.dateCreated),
        'POINTS BLOCKED': restaurant.pointsBlocked ? 'Yes' : 'No',
        'PAYMENT FAILED': restaurant.paymentFailed ? 'Yes' : 'No',
        'HAS CARD': restaurant.hasCard ? 'Yes' : 'No',
    })) : [];

    const renderCell = (header: string, value: any, row: Record<string, any>) => {
        if (header === 'FLAGS') {
            if (!value || value === '—') return '—';
            const flags = String(value).split(', ').filter(Boolean);
            return (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {flags.map((flag) => (
                        <span
                            key={flag}
                            style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: '10px',
                                textTransform: 'uppercase',
                                background:
                                    flag === 'over_limit'
                                        ? 'rgba(239, 68, 68, 0.12)'
                                        : flag === 'payment_failed'
                                            ? 'rgba(239, 68, 68, 0.12)'
                                            : 'rgba(130, 141, 169, 0.15)',
                                color:
                                    flag === 'over_limit' || flag === 'payment_failed'
                                        ? '#EF4444'
                                        : '#828DA9',
                            }}
                        >
                            {flag.replace('_', ' ')}
                        </span>
                    ))}
                </div>
            );
        }
        if (header === 'STATUS') {
            const normalized =
                value === 'DISABLED' ? 'SUSPENDED' : value;
            return <StatusIndicator status={normalized as 'ACTIVE' | 'PENDING' | 'SUSPENDED'} />;
        }
        if (header === 'ACTIONS') {
            return (
                <span
                    onClick={() => handleRestaurantSelect(row)}
                    style={{ cursor: 'pointer', color: '#828DA9' }}
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="6" r="1.5" fill="currentColor" />
                        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                        <circle cx="12" cy="18" r="1.5" fill="currentColor" />
                    </svg>
                </span>
            );
        }
        if (header === 'S/N') {
            return <span style={{ fontWeight: 600, color: '#5D47C1' }}>{value}</span>;
        }
        return value;
    };

    const mockUsers: User[] = [
        { id: '1', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'SUPER ADMIN', activeStatus: '12/05/2025 12:02PM' },
        { id: '2', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'ADMIN', activeStatus: '12/05/2025 12:02PM' },
        { id: '3', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'SUPPORT', activeStatus: '12/05/2025 12:02PM' },
        { id: '4', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'MANAGER', activeStatus: '12/05/2025 12:02PM' },
        { id: '5', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'STAFF', activeStatus: '12/05/2025 12:02PM' },
        { id: '6', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'STAFF', activeStatus: '12/05/2025 12:02PM' },
        { id: '7', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'INTERN', activeStatus: '12/05/2025 12:02PM' },
        { id: '8', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'STAFF', activeStatus: '12/05/2025 12:02PM' },
        { id: '9', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'INTERN', activeStatus: '12/05/2025 12:02PM' },
        { id: '10', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'STAFF', activeStatus: '12/05/2025 12:02PM' },
        { id: '11', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'STAFF', activeStatus: '12/05/2025 12:02PM' },
        { id: '12', name: 'Call me senSÉ', email: 'ideastoimpact.sense@g...', role: 'STAFF', activeStatus: '12/05/2025 12:02PM' },
    ];

    
    const tabs = [
        {
            name: 'Details',
            content: (
                <div style={{ padding: '0 16px' }}>
                    {detailsLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            <LoadingOverlay visible={true} />
                        </div>
                    ) : detailsError ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#EF4444' }}>
                            Error: {detailsError}
                        </div>
                    ) : selectedRestaurantDetails ? (
                        <>
                            <ModalCard title="">
                                <DetailRow label="RESTAURANT ID" value={selectedRestaurantDetails.details.id} />
                            </ModalCard>
                            <ModalCard title="">
                                <DetailRow label="RESTAURANT PHOTO">
                                    <Avatar src={selectedRestaurantDetails.details.logo} size={80} radius="sm" />
                                </DetailRow>
                            </ModalCard>
                            <ModalCard title="RESTAURANT DETAILS">
                                <DetailRow label="RESTAURANT NAME" value={selectedRestaurantDetails.details.restaurant_name} />
                                <DetailRow label="ADDRESS" value={selectedRestaurantDetails.details.address} />
                                <DetailRow label="LOCATION" value={selectedRestaurantDetails.details.address} />
                            </ModalCard>
                            <ModalCard title="CONTACT DETAILS">
                                <DetailRow label="EMAIL" value={selectedRestaurantDetails.details.email} />
                                <DetailRow label="PHONE NUMBER" value={selectedRestaurantDetails.details.phone} />
                                <DetailRow label="WEBSITE" value={selectedRestaurantDetails.details.website} />
                            </ModalCard>
                            <ModalCard title="BILLING FLAGS">
                                <DetailRow label="POINTS BLOCKED" value={selectedRestaurant?.['POINTS BLOCKED'] || 'No'} />
                                <DetailRow label="PAYMENT FAILED" value={selectedRestaurant?.['PAYMENT FAILED'] || 'No'} />
                                <DetailRow label="HAS CARD" value={selectedRestaurant?.['HAS CARD'] || 'No'} />
                                <DetailRow label="FLAGS" value={selectedRestaurant?.FLAGS || '—'} />
                            </ModalCard>
                        </>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px' }}>
                            No restaurant details available
                        </div>
                    )}
                </div>
            ),
        },
        // { name: 'Loyalty Program', content: <p style={{padding: '16px'}}>Loyalty Program</p> },
        // { name: 'Points Transactions', content: <p style={{padding: '16px'}}>Points Transactions</p> },
        // { name: 'Users', content: <div style={{ padding: '0 16px' }}><UsersTab users={mockUsers} /> </div> },
        {
            name: 'Analytics', content: <div style={{ padding: '0 16px' }}>
                {detailsLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <LoadingOverlay visible={true} />
                    </div>
                ) : detailsError ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#EF4444' }}>
                        Error: {detailsError}
                    </div>
                ) : selectedRestaurantDetails ? (
                    <>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                            <ModalBreadCrumb 
                                title="Total visiting" 
                                subtitle="CUSTOMERS" 
                                icon={fileIcon} 
                                count={selectedRestaurantDetails.analytics.total_visits.toString()} 
                            /> 
                            <ModalBreadCrumb 
                                title="Total points" 
                                subtitle="GENERATED" 
                                icon={fileIcon} 
                                count={selectedRestaurantDetails.analytics.total_points.toLocaleString()} 
                            /> 
                        </div>
                        <Graph
                            title="POINTS GRAPH"
                            datasets={[
                                {
                                    name: 'Points Issued',
                                    color: '#5D47C1',
                                    data: selectedRestaurantDetails.analytics.points_graph.map((item: any) => ({
                                        name: formatDisplayDate(item.date).replace(/, \d{4}$/, ''),
                                        value: item.no_of_points_issued
                                    }))
                                },
                                {
                                    name: 'Points Redeemed',
                                    color: '#EF7013',
                                    data: selectedRestaurantDetails.analytics.points_graph.map((item: any) => ({
                                        name: formatDisplayDate(item.date).replace(/, \d{4}$/, ''),
                                        value: item.no_of_points_redeemed
                                    }))
                                }
                            ]}
                            xAxisKey="name"
                            yAxisFormatter={(tick) => tick.toLocaleString()}
                            yAxisDomain={(() => {
                                const values = selectedRestaurantDetails.analytics.points_graph.flatMap((item: any) => [
                                    item.no_of_points_issued,
                                    item.no_of_points_redeemed,
                                ]);
                                const maxValue = Math.max(...values, 0);
                                const top = maxValue <= 0 ? 4 : Math.ceil(maxValue * 1.15);
                                return [0, top] as [number, number];
                            })()}
                            yAxisTicks={(() => {
                                const values = selectedRestaurantDetails.analytics.points_graph.flatMap((item: any) => [
                                    item.no_of_points_issued,
                                    item.no_of_points_redeemed,
                                ]);
                                const maxValue = Math.max(...values, 0);
                                if (maxValue <= 0) return [0, 1, 2, 3, 4];
                                const top = Math.ceil(maxValue * 1.15);
                                const step = Math.max(1, Math.ceil(top / 4));
                                return [0, step, step * 2, step * 3, top];
                            })()}
                        />
                    </>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        No analytics data available
                    </div>
                )}
            </div>
        },
    ];

    if (loading && !data) {
        return (
            <div style={{ padding: '0 32px', position: 'relative', minHeight: '400px' }}>
                <LoadingOverlay visible={true} />
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ padding: '0 32px' }}>
                <div style={{ 
                    textAlign: 'center', 
                    padding: '40px', 
                    color: '#EF4444',
                    fontSize: '16px'
                }}>
                    Error: {error}
                </div>
            </div>
        );
    }

    return (
        <div style={{ padding: '0 32px' }}>
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                actions={restaurantActions}
                data={{
                    title: selectedRestaurant?.['RESTAURANT NAME'],
                    status: modalStatus,
                    tabs
                }}
            />
           
            <Table
                title={tableTitle}
                analytics={analytics}
                headers={headers}
                data={tableData}
                renderCell={renderCell}
                activeAnalyticsKey={statusFilter}
                onAnalyticsItemClick={(key) => {
                    setStatusFilter(key);
                    setCurrentPage(1);
                }}
                pagination={{
                    small: false,
                    currentPage: data?.pagination.currentPage || currentPage,
                    totalPages: data?.pagination.totalPages || 1,
                    totalResults: data?.pagination.totalItems || 0,
                    resultsPerPage: data?.pagination.itemsPerPage || resultsPerPage,
                    onPageChange: async (page: number) => {
                        setCurrentPage(page);
                        await fetchRestaurants(page, resultsPerPage, statusFilter);
                    },
                }}
            />
        </div>
    );
};
export default Restaurants;