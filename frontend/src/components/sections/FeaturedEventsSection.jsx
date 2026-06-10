import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import EventCard from "../cards/EventCard";
import SectionHeader from "../ui/SectionHeader";

function FeaturedEventsSection({ events = [] }) {
  if (!events.length) return null;

  return (
    <section className="page-shell py-20">
      <SectionHeader
        eyebrow="Featured events"
        title="Premium picks this week"
        description="A carousel of high-demand sessions, curated from the same live event API that powers booking."
        action={
          <Link className="secondary-button" to="/calendar">
            Calendar View
          </Link>
        }
      />
      <Swiper
        modules={[Autoplay, Pagination]}
        autoplay={{ delay: 3800, disableOnInteraction: false }}
        loop={events.length > 3}
        pagination={{ clickable: true }}
        spaceBetween={24}
        breakpoints={{
          0: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1180: { slidesPerView: 3 }
        }}
        className="!pb-12"
      >
        {events.map((event, index) => (
          <SwiperSlide className="h-auto" key={event.id}>
            <EventCard event={event} featured index={index} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}

export default FeaturedEventsSection;
