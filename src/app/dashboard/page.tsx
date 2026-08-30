"use client";

import { useTitle } from "@/context/TitleContext";
import { useEffect, useMemo } from "react";
import BreadCrumbs from "@/components/BreadCrumbs";
import restaurantsIcon from "../../assets/svg/dashboardrestaurants.svg";
import customersIcon from "../../assets/svg/dashboardcustomers.svg";
import Image from "next/image";
import Graph from "@/components/Graph";
import LeaderBoard from "@/components/LeaderBoard";
import { useDashboard } from "@/customHooks/useDashboard";

const RestaurantsIcon = () => <Image src={restaurantsIcon} alt="Restaurants" width={24} height={24}/>
const CustomersIcon = () => <Image src={customersIcon} alt="Customers" width={24} height={24}/>

function buildAxisConfig(values: number[]) {
  const maxValue = Math.max(...values, 0);
  if (maxValue <= 0) {
    return {
      yAxisDomain: [0, 4] as [number, number],
      yAxisTicks: [0, 1, 2, 3, 4],
      yAxisFormatter: (tick: number) => tick.toLocaleString(),
    };
  }

  const top = Math.ceil(maxValue * 1.15);
  const step = Math.max(1, Math.ceil(top / 4));
  return {
    yAxisDomain: [0, top] as [number, number],
    yAxisTicks: [0, step, step * 2, step * 3, top],
    yAxisFormatter: (tick: number) => tick.toLocaleString(),
  };
}

export default function Dashboard() {
  const { setTitle, setAction, setActionText } = useTitle();
  const { data, loading, refreshing, error, selectedMonth, setSelectedMonth, refreshData } = useDashboard();

  useEffect(() => {
    setTitle("Dashboard");
  }, [setTitle, setAction, setActionText]);

  const restaurantStats = data?.restaurants ? [
    { title: "Total Registered", data: data.restaurants.totalRegistered, label: "RESTAURANTS" },
    { title: `${data.restaurants.month} Registered`, data: data.restaurants.monthlyRegistered, label: "RESTAURANTS" },
    { title: "Active", data: data.restaurants.totalActive, label: "RESTAURANTS" },
    { title: "Pending", data: data.restaurants.totalPending ?? data.restaurants.totalInactive ?? 0, label: "RESTAURANTS" },
  ] : [
    { title: "Total Registered", data: 0, label: "RESTAURANTS" },
    { title: "This Month Registered", data: 0, label: "RESTAURANTS" },
    { title: "Active", data: 0, label: "RESTAURANTS" },
    { title: "Pending", data: 0, label: "RESTAURANTS" },
  ];

  const customerStats = data?.customers ? [
    { title: "Total Registered", data: data.customers.totalRegistered, label: "CUSTOMERS" },
    { title: `${data.customers.month} Registered`, data: data.customers.monthlyRegistered, label: "CUSTOMERS" },
    { title: "With Points Activity", data: data.customers.customersWithPoints ?? data.customers.totalActive, label: "CUSTOMERS" },
    { title: "Without Activity", data: data.customers.totalInactive ?? 0, label: "CUSTOMERS" },
  ] : [
    { title: "Total Registered", data: 0, label: "CUSTOMERS" },
    { title: "This Month Registered", data: 0, label: "CUSTOMERS" },
    { title: "With Points Activity", data: 0, label: "CUSTOMERS" },
    { title: "Without Activity", data: 0, label: "CUSTOMERS" },
  ];

  const graphDatasets = data?.userActivity ? [
    {
      name: 'New Signups',
      color: '#5D47C1',
      data: data.userActivity,
    },
  ] : [
    {
      name: 'New Signups',
      color: '#5D47C1',
      data: [],
    },
  ];

  const graphPointsDatasets = data?.pointsData ? [
    {
      name: 'Points Redeemed',
      color: '#5D47C1',
      data: data.pointsData.map(item => ({ name: item.name, value: item.pointsRedeemed })),
    },
    {
      name: 'Points Issued',
      color: '#EF7013',
      data: data.pointsData.map(item => ({ name: item.name, value: item.pointsIssued })),
    },
  ] : [
    {
      name: 'Points Redeemed',
      color: '#5D47C1',
      data: [],
    },
    {
      name: 'Points Issued',
      color: '#EF7013',
      data: [],
    },
  ];

  const userActivityAxis = useMemo(
    () => buildAxisConfig(data?.userActivity?.map((item) => item.value) || []),
    [data?.userActivity]
  );

  const pointsAxis = useMemo(() => {
    const values = (data?.pointsData || []).flatMap((item) => [
      item.pointsIssued,
      item.pointsRedeemed,
    ]);
    return buildAxisConfig(values);
  }, [data?.pointsData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Dashboard</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
   <div>
     <div className="flex p-8" style={{ gap: '10px', padding: ' 10px 40px ' }}>
      <BreadCrumbs 
        icon={<RestaurantsIcon />} 
        title="RESTAURANTS" 
        stats={restaurantStats}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        onRefresh={refreshData}
        refreshing={refreshing}
      />
      <BreadCrumbs 
        icon={<CustomersIcon />} 
        title="CUSTOMERS" 
        stats={customerStats}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        onRefresh={refreshData}
        refreshing={refreshing}
      />
    </div>
    <div className="flex p-8" style={{ gap: '10px', padding: ' 10px 40px ' }}>
        <Graph 
          title="NEW SIGNUPS"
          datasets={graphDatasets}
          xAxisKey="name"
          yAxisFormatter={userActivityAxis.yAxisFormatter}
          yAxisDomain={userActivityAxis.yAxisDomain}
          yAxisTicks={userActivityAxis.yAxisTicks}
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
          onRefresh={refreshData}
          refreshing={refreshing}
        />
     <div className="w-[40%] flex">
      <LeaderBoard
        title="CUSTOMER LEADERBOARD"
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        onRefresh={refreshData}
        refreshing={refreshing}
      >
        {data?.customerLeaderboard && data.customerLeaderboard.length > 0 ? (
          data.customerLeaderboard.map((customer) => (
            <div key={customer.id} className="flex items-center justify-between p-2">
              <span className="font-medium">{customer.rank}. {customer.name}</span>
              <span className="text-sm text-gray-600">{customer.totalPoints.toLocaleString()} pts</span>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No customer data available</p>
        )}
      </LeaderBoard>
     </div>
    </div>
    <div className="flex p-8" style={{ gap: '10px', padding: ' 10px 40px ' }}>
      
     <div className="w-[40%] flex">
      <LeaderBoard
        title="RESTAURANT LEADERBOARD"
        colors = {{ background: '#F9F1EC', border: '#D7DDFF' }}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        onRefresh={refreshData}
        refreshing={refreshing}
      >
        {data?.restaurantLeaderboard && data.restaurantLeaderboard.length > 0 ? (
          data.restaurantLeaderboard.map((restaurant) => (
            <div key={restaurant.id} className="flex items-center justify-between p-2">
              <span className="font-medium">{restaurant.rank}. {restaurant.name}</span>
              <span className="text-sm text-gray-600">{restaurant.totalPoints.toLocaleString()} pts</span>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No restaurant data available</p>
        )}
      </LeaderBoard>
     </div>
     <Graph 
        title="POINTS GRAPH"
        datasets={graphPointsDatasets}
        xAxisKey="name"
        yAxisFormatter={pointsAxis.yAxisFormatter}
        yAxisDomain={pointsAxis.yAxisDomain}
        yAxisTicks={pointsAxis.yAxisTicks}
        selectedMonth={selectedMonth}
        onMonthChange={setSelectedMonth}
        onRefresh={refreshData}
        refreshing={refreshing}
      />
    </div>
   </div>
  );
}
