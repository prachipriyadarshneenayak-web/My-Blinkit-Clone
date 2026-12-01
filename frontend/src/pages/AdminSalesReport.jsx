import { useEffect, useState } from "react";
import API from "../api/axios";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const AdminSalesReport = () => {
  const [report, setReport] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    todaySales: 0,
    monthlySales: [],
  });

  const [filter, setFilter] = useState("month");

  useEffect(() => {
    fetchReport();
  }, [filter]);

  const fetchReport = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await API.get(
        `/admin/sales-report?filter=${filter}`,
        {
            headers: {
            Authorization: `Bearer ${token}`,
            },
        }
      );

      setReport(data);

    } catch (error) {
      console.log(error);
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Sales Report", 14, 20);

    autoTable(doc, {
        startY: 35,
        head: [["Title", "Value"]],
        body: [
        ["Total Revenue", `₹${report.totalRevenue}`],
        ["Total Orders", report.totalOrders],
        ["Today's Sales", `₹${report.todaySales}`],
        ],
    });

    autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 15,
        head: [["Month", "Revenue"]],
        body: report.monthlySales.map((item) => [
        item.month,
        `₹${item.revenue}`,
        ]),
    });

    doc.save("SalesReport.pdf");
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(report.monthlySales);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Sales Report"
    );

    const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
    });

    const file = new Blob([excelBuffer], {
        type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(file, "SalesReport.xlsx");
  };

  return (
    <div style={{ display: "flex" }}>
      <AdminSidebar />

      <div style={{ flex: 1 }}>
        <AdminHeader />

        <div style={{ padding: 30 }}>

          <h1>Sales Report</h1>

          <div
            style={{
                marginTop: "20px",
                marginBottom: "20px",
            }}
            >
            <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                style={{
                padding: "10px",
                borderRadius: "6px",
                width: "220px",
                }}
            >
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
            </select>
          </div>

          <button
            onClick={exportPDF}
            style={{
                padding: "10px 20px",
                background: "#0c831f",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                marginTop: "15px",
            }}
            >
            📄 Export PDF
          </button>

          <button
            onClick={exportExcel}
            style={{
                marginLeft: "15px",
                padding: "10px 20px",
                background: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
            }}
            >
            📥 Export Excel
          </button>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 20,
              marginTop: 30,
            }}
          >

            <div className="stat-card">
              <h3>Total Revenue</h3>
              <h1>₹{report.totalRevenue}</h1>
            </div>

            <div className="stat-card">
              <h3>Total Orders</h3>
              <h1>{report.totalOrders}</h1>
            </div>

            <div className="stat-card">
              <h3>Today's Sales</h3>
              <h1>₹{report.todaySales}</h1>
            </div>

          </div>

          <div
            style={{
              marginTop: 40,
              height: 400,
            }}
          >

            <ResponsiveContainer>

              <BarChart
                data={report.monthlySales}
              >

                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="month" />

                <YAxis />

                <Tooltip />

                <Bar
                  dataKey="revenue"
                  fill="#0c831f"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminSalesReport;