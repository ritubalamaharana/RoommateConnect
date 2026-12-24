import aarav from "../assets/images/aarav.jpg";
import nisha from "../assets/images/ananya.jpg";
import rohan from "../assets/images/kunal.jpg";
import meera from "../assets/images/sara.jpg";

export const roommates = [
  {
    id: 1, name: "Aarav Mehta", role: "Product Designer", match: 94, img: aarav,
    bio: "Designer, early riser and weekend cyclist. Looking for a calm, social home.",
    area: "Bengaluru · Indiranagar", budgetMin: 18, budgetMax: 24,
    moveIn: "01 Dec", moveDate: "2026-12-01", accommodation: "Private room",
    tags: ["Non-smoker", "Early riser"],
  },
  {
    id: 2, name: "Nisha Kapoor", role: "Data Analyst", match: 91, img: nisha,
    bio: "Hybrid worker who loves cooking, reading and a tidy shared space.",
    area: "Bengaluru · HSR Layout", budgetMin: 16, budgetMax: 22,
    moveIn: "15 Dec", moveDate: "2026-12-15", accommodation: "Private room",
    tags: ["Non-smoker", "Early riser"],
  },
  {
    id: 3, name: "Rohan Iyer", role: "Software Engineer", match: 87, img: rohan,
    bio: "Backend engineer who works from home and enjoys board games and quiet evenings.",
    area: "Bengaluru · Koramangala", budgetMin: 20, budgetMax: 28,
    moveIn: "01 Jan", moveDate: "2027-01-01", accommodation: "Shared room",
    tags: ["Non-smoker", "Night owl"],
  },
  {
    id: 4, name: "Meera Shah", role: "UX Researcher", match: 83, img: meera,
    bio: "Researcher who loves plants, yoga and keeping the shared kitchen spotless.",
    area: "Bengaluru · Domlur", budgetMin: 14, budgetMax: 20,
    moveIn: "10 Dec", moveDate: "2026-12-10", accommodation: "Shared room",
    tags: ["Vegetarian", "Pet friendly"],
  },
];