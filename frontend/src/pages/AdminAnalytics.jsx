import { useEffect, useState } from "react";
import API from "../api/axios";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

import AnalyticsCard from "../components/admin/AnalyticsCard";

const AdminAnalytics = () => {
    const [analytics, setAnalytics] = useState({});

    const fetchAnalytics = async () => {
        try {
            const token = localStorage.getItem("token");

            const { data } = await API.get(
            "/dashboard/analytics",
            {
                headers: {
                Authorization: `Bearer ${token}`,
                },
            }
            );

            console.log(data);

            setAnalytics(data);
        } catch (error) {
            console.log(error);
        }
        };

    useEffect(() => {
        fetchAnalytics();
        }, []);
    return (
        <div style={{ display: "flex" }}>

            <AdminSidebar />

            <div style={{ flex: 1 }}>

            <AdminHeader />

            <div style={{ padding: "30px" }}>

                <h1>📊 Sales Analytics</h1>

                <div className="analytics-grid">

                <AnalyticsCard
                    title="Total Revenue"
                    value={`₹${analytics.totalRevenue || 0}`}
                />

                <AnalyticsCard
                    title="Monthly Revenue"
                    value={`₹${analytics.monthlyRevenue || 0}`}
                />

                <AnalyticsCard
                    title="Weekly Revenue"
                    value={`₹${analytics.weeklyRevenue || 0}`}
                />

                <AnalyticsCard
                    title="Daily Revenue"
                    value={`₹${analytics.dailyRevenue || 0}`}
                />

                <AnalyticsCard
                    title="Average Order"
                    value={`₹${analytics.averageOrderValue || 0}`}
                />

                <AnalyticsCard
                    title="Customers"
                    value={analytics.totalCustomers || 0}
                />

                <AnalyticsCard
                    title="Products Sold"
                    value={analytics.totalProductsSold || 0}
                />

                </div>

            </div>

            </div>

        </div>
        );
};

export default AdminAnalytics;