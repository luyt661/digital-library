import React from "react";
import { useAuth } from "@/auth/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { getTrendingBooks } from "@/api/homeApi";
import { useNavigate } from "react-router-dom";
import { useBorrowCart } from "@/context/BorrowCartContext";

export default function HeroSection() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToCart } = useBorrowCart();

  // Extract first name or fallback to "Reader"
  const firstName = user?.fullName ? user.fullName.split(" ")[0] : "Reader";

  const { data: trendingBooks } = useQuery({
    queryKey: ["hero", "trending-books"],
    queryFn: async () => {
      const response = await getTrendingBooks({ days: 30, limit: 1 });
      return response.data;
    },
  });

  const featuredBook =
    trendingBooks && trendingBooks.length > 0 ? trendingBooks[0] : null;

  return (
    <section className="relative overflow-hidden rounded-[2rem] min-h-[400px] flex items-center bg-gradient-to-br from-primary/90 to-primary p-8 md:p-12 shadow-md">
      <div className="grid md:grid-cols-2 gap-12 items-center w-full relative z-10">
        <div className="space-y-6 text-primary-foreground">
          <h1 className="text-4xl md:text-5xl font-bold font-serif">
            Welcome back, {firstName}!
          </h1>
          <p className="text-lg opacity-90 max-w-md">
            Continue your intellectual journey. Discover your next favorite book
            among our curated scholarly archives.
          </p>
          <div className="flex gap-4 pt-4">
            <button
              onClick={() => navigate("/book")}
              className="bg-background text-primary px-8 py-3 rounded-full text-sm font-semibold hover:scale-105 transition-transform shadow-sm"
            >
              Explore Catalog
            </button>
            <button
              onClick={() => navigate("/my-library")}
              className="border border-white/30 bg-white/10 backdrop-blur-sm text-primary-foreground px-8 py-3 rounded-full text-sm font-semibold hover:bg-white/20 transition-all"
            >
              Reservation
            </button>
          </div>
        </div>

        <div className="hidden md:flex justify-end">
          {featuredBook && (
            <div className="flex gap-8 items-center bg-background/10 backdrop-blur-md border border-white/20 p-6 rounded-[2rem] max-w-lg shadow-2xl">
              <div className="shrink-0 w-40 h-56 rounded-lg overflow-hidden shadow-lg -rotate-3 transition-transform hover:rotate-0 duration-300 bg-white">
                <img
                  className="w-full h-full object-cover"
                  alt={featuredBook.title}
                  src={
                    featuredBook.coverImage ||
                    "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800"
                  }
                  onError={(e) => {
                    e.target.src =
                      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800";
                  }}
                />
              </div>
              <div className="space-y-3">
                <span className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-xs uppercase tracking-wider font-bold">
                  Top Trending
                </span>
                <h3
                  className="text-2xl font-bold text-primary-foreground leading-tight line-clamp-2"
                  title={featuredBook.title}
                >
                  {featuredBook.title}
                </h3>
                <p className="text-sm text-primary-foreground/80 line-clamp-1">
                  {featuredBook.author || "Unknown author"}
                </p>
                <div className="flex items-center gap-1 text-secondary">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star_half
                  </span>
                  <span className="ml-2 text-sm text-primary-foreground/90">
                    (4.8/5)
                  </span>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() =>
                      addToCart({
                        id: featuredBook.bookId,
                        title: featuredBook.title,
                        authorName: featuredBook.author,
                        coverImage: featuredBook.coverImage,
                        categoryName:
                          featuredBook.categoryName || "Unknown Category",
                      })
                    }
                    className="bg-background text-primary px-4 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm"
                  >
                    Borrow Now
                  </button>
                  <button
                    onClick={() => navigate(`/book/${featuredBook.bookId}`)}
                    className="text-primary-foreground px-4 py-2 rounded-full text-sm font-semibold hover:bg-white/10 transition-colors"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Background Decorative Shapes */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-secondary/30 rounded-full blur-[80px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-80 h-80 bg-primary-foreground/10 rounded-full blur-[60px] pointer-events-none"></div>
    </section>
  );
}
