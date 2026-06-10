import {
  FiActivity,
  FiCpu,
  FiHeadphones,
  FiMic,
  FiMonitor,
  FiUsers
} from "react-icons/fi";

export const fallbackEventImages = [
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80"
];

export const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=2200&q=80",
    label: "Live festivals"
  },
  {
    image: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=2200&q=80",
    label: "Tech workshops"
  },
  {
    image: "https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=2200&q=80",
    label: "Conferences"
  }
];

export const categoryCards = [
  { name: "Music", description: "Live nights and cultural showcases", icon: FiHeadphones },
  { name: "Tech", description: "Hackathons, expos, and demos", icon: FiCpu },
  { name: "Workshop", description: "Hands-on learning sessions", icon: FiMonitor },
  { name: "Conference", description: "Expert talks and panels", icon: FiMic },
  { name: "Festival", description: "Campus-scale celebrations", icon: FiActivity },
  { name: "Sports", description: "Energetic team experiences", icon: FiUsers }
];

export function getEventImage(event, index = 0) {
  return event?.image_url || fallbackEventImages[index % fallbackEventImages.length];
}
