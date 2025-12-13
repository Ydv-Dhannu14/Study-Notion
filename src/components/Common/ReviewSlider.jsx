



import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";

// Core Swiper CSS
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/pagination";

import "../../App.css";

// Icons for custom star rating
import { FaStar, FaRegStar, FaStarHalfAlt } from "react-icons/fa";

// Swiper modules
import { Autoplay, FreeMode, Pagination } from "swiper/modules";

// API
import { apiConnector } from "../../services/apiConnector";
import { ratingsEndpoints } from "../../services/apis";


// ⭐ Local Star Component (Replaces react-rating-stars-component)
const StarsDisplay = ({ value = 0, size = 18 }) => {
  const val = Math.max(0, Math.min(5, Number(value) || 0));
  const stars = [];

  for (let i = 0; i < 5; i++) {
    const threshold = i + 1;
    if (val >= threshold) {
      stars.push(<FaStar key={i} size={size} className="text-yellow-400" />);
    } else if (val >= threshold - 0.5) {
      stars.push(<FaStarHalfAlt key={i} size={size} className="text-yellow-400" />);
    } else {
      stars.push(<FaRegStar key={i} size={size} className="text-yellow-400/40" />);
    }
  }

  return <div className="flex items-center gap-1">{stars}</div>;
};



function ReviewSlider() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const truncateWords = 15;


  // 🔥 Fetch reviews from backend
  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoading(true);
      setError(null);

      try {
        const { data } = await apiConnector(
          "GET",
          ratingsEndpoints.REVIEWS_DETAILS_API
        );

        const items = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];

        if (mounted) setReviews(items);
      } catch (err) {
        console.error("Error loading reviews:", err);
        if (mounted) setError("Failed to load reviews");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => (mounted = false);
  }, []);




  // Loading UI
  if (loading) {
    return (
      <div className="text-white flex justify-center items-center h-[184px]">
        Loading reviews...
      </div>
    );
  }

  // Error UI
  if (error) {
    return (
      <div className="text-white flex justify-center items-center h-[184px]">
        {error}
      </div>
    );
  }

  // No reviews
  if (!reviews.length) {
    return (
      <div className="text-white flex justify-center items-center h-[184px]">
        No reviews available
      </div>
    );
  }




  return (
    <div className="text-white max-w-maxContent mx-auto my-[50px]">
      <Swiper
        slidesPerView={4}
        spaceBetween={25}
        loop={true}
        freeMode={true}
        autoplay={{
          delay: 2500,
          disableOnInteraction: false,
        }}
        modules={[Autoplay, FreeMode, Pagination]}
        pagination={{ clickable: true }}
        breakpoints={{
          320: { slidesPerView: 1, spaceBetween: 12 },
          640: { slidesPerView: 2, spaceBetween: 16 },
          1024: { slidesPerView: 3, spaceBetween: 20 },
          1280: { slidesPerView: 4, spaceBetween: 25 },
        }}
        className="w-full"
      >



        {reviews.map((review, i) => {
          const reviewer = review?.user ?? {};
          const firstName = reviewer.firstName || "";
          const lastName = reviewer.lastName || "";
          const rating = Number(review?.rating) || 0;

          const avatar =
            reviewer.image ||
            `https://api.dicebear.com/5.x/initials/svg?seed=${
              firstName + " " + lastName
            }`;

          const text =
            typeof review?.review === "string" ? review.review : "";

          const words = text ? text.split(" ") : [];
          const truncated =
            words.length > truncateWords
              ? words.slice(0, truncateWords).join(" ") + "..."
              : text;



          return (
            <SwiperSlide key={review._id ?? i}>
              <div className="bg-richblack-800 p-3 rounded-lg flex flex-col gap-3 text-[14px]">
                
                {/* Reviewer info */}
                <div className="flex items-center gap-4">
                  <img
                    src={avatar}
                    alt="User"
                    className="h-10 w-10 rounded-full object-cover"
                  />

                  <div>
                    <h1 className="font-semibold text-richblack-5">
                      {(firstName + " " + lastName).trim() || "Anonymous"}
                    </h1>
                    <h2 className="text-xs text-richblack-400">
                      {review?.course?.courseName || "Unknown Course"}
                    </h2>
                  </div>
                </div>

                {/* Review text */}
                <p className="text-richblack-50">{truncated}</p>

                {/* Rating */}
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{rating.toFixed(1)}</span>
                  <StarsDisplay value={rating} size={18} />
                </div>

              </div>
            </SwiperSlide>
          );
        })}

      </Swiper>
    </div>
  );
}

export default ReviewSlider;
