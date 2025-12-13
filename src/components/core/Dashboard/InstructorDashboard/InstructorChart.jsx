


import React, { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  // you can add more Chart.js pieces here if you use other chart types
} from "chart.js";
import { Pie } from "react-chartjs-2";

// Register needed Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

export default function InstructorChart({ courses = [] }) {
  // State to keep track of the currently selected chart
  const [currChart, setCurrChart] = useState("students");

  // Function to generate random colors for the chart (kept deterministic per render using useMemo)
  const generateRandomColors = (numColors) => {
    const colors = [];
    for (let i = 0; i < numColors; i++) {
      const color = `rgb(${Math.floor(Math.random() * 256)}, ${Math.floor(
        Math.random() * 256
      )}, ${Math.floor(Math.random() * 256)})`;
      colors.push(color);
    }
    return colors;
  };

  // Memoize labels and colors so they don't change on every re-render
  const labels = useMemo(() => courses.map((c) => c.courseName || "Unnamed"), [courses]);
  const colors = useMemo(() => generateRandomColors(labels.length), [labels.length]);

  // Data for the chart displaying student information (memoized)
  const chartDataStudents = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Students Enrolled",
          data: courses.map((course) => course.totalStudentsEnrolled || 0),
          backgroundColor: colors,
          // optional: borderColor, borderWidth, etc.
        },
      ],
    }),
    [courses, labels, colors]
  );

  // Data for the chart displaying income information (memoized)
  const chartIncomeData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Income Generated",
          data: courses.map((course) => course.totalAmountGenerated || 0),
          backgroundColor: colors,
        },
      ],
    }),
    [courses, labels, colors]
  );

  // Options for the chart
  const options = useMemo(
    () => ({
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
        },
        tooltip: {
          enabled: true,
        },
      },
    }),
    []
  );

  // If there are no courses, show a friendly message instead of a blank chart
  if (!courses || courses.length === 0) {
    return (
      <div className="flex flex-1 flex-col gap-y-4 rounded-md bg-richblack-800 p-6">
        <p className="text-lg font-bold text-richblack-5">Visualize</p>
        <p className="text-sm text-richblack-200">No courses available to display.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-y-4 rounded-md bg-richblack-800 p-6">
      <p className="text-lg font-bold text-richblack-5">Visualize</p>

      <div className="space-x-4 font-semibold">
        <button
          onClick={() => setCurrChart("students")}
          className={`rounded-sm p-1 px-3 transition-all duration-200 ${
            currChart === "students" ? "bg-richblack-700 text-yellow-50" : "text-yellow-400"
          }`}
        >
          Students
        </button>
        <button
          onClick={() => setCurrChart("income")}
          className={`rounded-sm p-1 px-3 transition-all duration-200 ${
            currChart === "income" ? "bg-richblack-700 text-yellow-50" : "text-yellow-400"
          }`}
        >
          Income
        </button>
      </div>

      <div className="relative mx-auto h-64 w-full"> {/* fixed height makes rendering consistent */}
        <Pie data={currChart === "students" ? chartDataStudents : chartIncomeData} options={options} />
      </div>
    </div>
  );
}
