


import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { fetchInstructorCourses } from "../../../services/operations/courseDetailsAPI";
// import everything from SettingsAPI (works for both named and default exports)
import * as SettingsAPI from "../../../services/operations/SettingsAPI";
import InstructorChart from "./InstructorDashboard/InstructorChart";

export default function Instructor() {
  const { token } = useSelector((state) => state.auth);
  const { user } = useSelector((state) => state.profile);
  const [loading, setLoading] = useState(false);
  const [instructorData, setInstructorData] = useState([]); // expect array of aggregated data per course
  const [courses, setCourses] = useState([]); // expect array of course objects

  useEffect(() => {
    if (!token) return;

    (async () => {
      setLoading(true);
      try {
        // Resolve function from the imported SettingsAPI (supports named or default exports)
        const getInstructorDataFn =
          SettingsAPI.getInstructorData ?? SettingsAPI.default ?? (() => Promise.resolve([]));

        const instructorApiData = await getInstructorDataFn(token);
        const result = await fetchInstructorCourses(token);

        console.log("getInstructorData ->", instructorApiData);
        console.log("fetchInstructorCourses ->", result);

        // Normalize instructorApiData into an array
        let normalizedInstructorData = [];
        if (Array.isArray(instructorApiData)) {
          normalizedInstructorData = instructorApiData;
        } else if (instructorApiData?.data) {
          if (Array.isArray(instructorApiData.data)) normalizedInstructorData = instructorApiData.data;
          else if (Array.isArray(instructorApiData.data.courses)) normalizedInstructorData = instructorApiData.data.courses;
          else if (Array.isArray(instructorApiData.data.instructorSummary)) normalizedInstructorData = instructorApiData.data.instructorSummary;
        } else if (instructorApiData?.courses && Array.isArray(instructorApiData.courses)) {
          normalizedInstructorData = instructorApiData.courses;
        } else if (instructorApiData) {
          const possibleArrays = Object.values(instructorApiData).filter((v) => Array.isArray(v) && v.length > 0);
          normalizedInstructorData = possibleArrays[0] ?? [];
        }

        // Normalize fetchInstructorCourses result into courses array
        let normalizedCourses = [];
        if (Array.isArray(result)) {
          normalizedCourses = result;
        } else if (result?.data) {
          if (Array.isArray(result.data)) normalizedCourses = result.data;
          else if (Array.isArray(result.data.courses)) normalizedCourses = result.data.courses;
        } else if (result?.courses && Array.isArray(result.courses)) {
          normalizedCourses = result.courses;
        }

        setInstructorData(Array.isArray(normalizedInstructorData) ? normalizedInstructorData : []);
        setCourses(Array.isArray(normalizedCourses) ? normalizedCourses : []);
      } catch (error) {
        console.error("Instructor fetch error:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  // safe reductions with defaults
  const totalAmount = (instructorData || []).reduce(
    (acc, curr) => acc + Number(curr?.totalAmountGenerated ?? curr?.totalAmount ?? 0),
    0
  );

  const totalStudents = (instructorData || []).reduce(
    (acc, curr) => acc + Number(curr?.totalStudentsEnrolled ?? curr?.studentsEnrolled ?? curr?.totalStudents ?? 0),
    0
  );

  // helper to get student count per course for the "Your Courses" cards
  const getCourseStudentsCount = (course) => {
    if (!course) return 0;
    if (Array.isArray(course.studentsEnroled)) return course.studentsEnroled.length;
    if (Array.isArray(course.studentsEnrolled)) return course.studentsEnrolled.length;
    if (Array.isArray(course.students)) return course.students.length;
    if (typeof course.totalStudents === "number") return course.totalStudents;
    if (typeof course.totalStudentsEnrolled === "number") return course.totalStudentsEnrolled;
    return 0;
  };

  return (
    <div>
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-richblack-5">Hi {user?.firstName || "Instructor"} 👋</h1>
        <p className="font-medium text-richblack-200">Let's start something new</p>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : courses.length > 0 ? (
        <div>
          <div className="my-4 flex h-[450px] space-x-4">
            {totalAmount > 0 || totalStudents > 0 ? (
              <InstructorChart courses={instructorData.length ? instructorData : courses} />
            ) : (
              <div className="flex-1 rounded-md bg-richblack-800 p-6">
                <p className="text-lg font-bold text-richblack-5">Visualize</p>
                <p className="mt-4 text-xl font-medium text-richblack-50">Not Enough Data To Visualize</p>
              </div>
            )}

            <div className="flex min-w-[250px] flex-col rounded-md bg-richblack-800 p-6">
              <p className="text-lg font-bold text-richblack-5">Statistics</p>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-lg text-richblack-200">Total Courses</p>
                  <p className="text-3xl font-semibold text-richblack-50">{courses.length}</p>
                </div>
                <div>
                  <p className="text-lg text-richblack-200">Total Students</p>
                  <p className="text-3xl font-semibold text-richblack-50">{totalStudents}</p>
                </div>
                <div>
                  <p className="text-lg text-richblack-200">Total Income</p>
                  <p className="text-3xl font-semibold text-richblack-50">Rs. {totalAmount}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-md bg-richblack-800 p-6">
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold text-richblack-5">Your Courses</p>
              <Link to="/dashboard/my-courses">
                <p className="text-xs font-semibold text-yellow-50">View All</p>
              </Link>
            </div>

            <div className="my-4 flex items-start space-x-6">
              {courses.slice(0, 3).map((course) => (
                <div key={course._id ?? course.id ?? Math.random()} className="w-1/3">
                  <img
                    src={course.thumbnail ?? course.image ?? ""}
                    alt={course.courseName ?? course.title ?? "Course"}
                    className="h-[201px] w-full rounded-md object-cover"
                  />
                  <div className="mt-3 w-full">
                    <p className="text-sm font-medium text-richblack-50">{course.courseName ?? course.title ?? "Untitled Course"}</p>
                    <div className="mt-1 flex items-center space-x-2">
                      <p className="text-xs font-medium text-richblack-300">{getCourseStudentsCount(course)} students</p>
                      <p className="text-xs font-medium text-richblack-300">|</p>
                      <p className="text-xs font-medium text-richblack-300">Rs. {course.price ?? course.cost ?? 0}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-20 rounded-md bg-richblack-800 p-6 py-20">
          <p className="text-center text-2xl font-bold text-richblack-5">You have not created any courses yet</p>
          <Link to="/dashboard/add-course">
            <p className="mt-1 text-center text-lg font-semibold text-yellow-50">Create a course</p>
          </Link>
        </div>
      )}
    </div>
  );
}
