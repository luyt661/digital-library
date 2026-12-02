import React from "react";
import { Link } from "react-router-dom";

import { useBorrowCart } from "@/context/BorrowCartContext";
import { createBorrowRequest } from "@/api/myLibraryApi";
import apiClient from "@/api/apiClient";
import { useAuth } from "@/auth/AuthContext";
import toast from "react-hot-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function BorrowRequest() {
  const { user } = useAuth();
  const { cart, removeFromCart, clearCart } = useBorrowCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (cart.length === 0) {
      toast.error("Your borrow request is empty.");
      return;
    }
    try {
      setIsSubmitting(true);
      const bookIds = cart.map(b => b.bookId);
      await createBorrowRequest(bookIds);

      // Notify Member and Admin
      try {
        const memberId = user?.memberId || user?.id || 2;
        await apiClient.post('/api/notifications', {
          memberId: 1, // Admin
          type: 'NEW_BORROW_REQUEST',
          message: `Độc giả ${user?.fullName || 'Alice Smith'} vừa gửi yêu cầu mượn ${bookIds.length} cuốn sách mới. Vui lòng kiểm tra và duyệt đơn.`,
          deduplicationKey: `NOTIF-ADMIN-REQ-${Date.now()}`
        });
        await apiClient.post('/api/notifications', {
          memberId: memberId,
          type: 'BORROW_REQUEST_SUBMITTED',
          message: `Bạn đã gửi thành công yêu cầu mượn ${bookIds.length} cuốn sách. Vui lòng chờ thủ thư kiểm tra và duyệt đơn.`,
          deduplicationKey: `NOTIF-MEMBER-REQ-${Date.now()}`
        });
      } catch (notifErr) {
        console.warn("Notification error:", notifErr);
      }

      toast.success("Borrow request submitted successfully!");
      clearCart();
      navigate('/history');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to submit borrow request.");
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <main className="pt-8 pb-20 px-5 md:px-16 max-w-[1280px] mx-auto min-h-screen">
      {/* Header Section */}
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground">
              Borrow Request
            </h1>
            <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
              {cart.length} Selected Book{cart.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        <div className="flex items-center text-primary text-sm font-bold">
          <span className="material-symbols-outlined mr-1">arrow_back</span>
          <Link to="/book" className="hover:underline">
            Back to Catalog
          </Link>
        </div>
      </header>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Left Side: Selected Books List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-card border border-border rounded-xl text-center">
              <span className="material-symbols-outlined text-6xl text-muted-foreground mb-4">shopping_bag</span>
              <h3 className="text-xl font-bold text-foreground mb-2">Your borrow request is empty</h3>
              <p className="text-muted-foreground mb-6">Explore the catalog and add some books to borrow.</p>
              <Link to="/home" className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-bold hover:opacity-90 transition-opacity">
                Browse Books
              </Link>
            </div>
          ) : (
            cart.map((book) => (
              <div
                key={book.bookId}
                className="flex gap-6 p-6 bg-card border border-border rounded-xl hover:shadow-md hover:border-primary transition-all duration-300"
              >
                <div className="w-24 h-36 flex-shrink-0 bg-muted rounded overflow-hidden border border-border">
                  <img
                    className="w-full h-full object-cover"
                    src={book.coverImage || "/placeholder-book.svg"}
                    alt={book.title}
                    onError={(e) => { 
                      e.currentTarget.onerror = null; 
                      e.currentTarget.src = "/placeholder-book.svg"; 
                    }}
                  />
                </div>
                <div className="flex-grow flex flex-col justify-between py-1">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-bold text-foreground mb-1 leading-tight line-clamp-2">
                          {book.title}
                        </h3>
                        <p className="text-muted-foreground text-sm font-medium">
                          by {book.author?.fullName || book.authorName || 'Unknown'} • {book.publicationYear || 'Unknown'}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(book.bookId)}
                        className="text-destructive hover:bg-destructive/10 p-2 rounded-full transition-colors flex items-center justify-center shrink-0"
                        title="Remove"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          delete
                        </span>
                      </button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs font-bold rounded uppercase tracking-wider">
                        {book.category?.name || 'Uncategorized'}
                      </span>
                      <span className="px-2 py-0.5 border border-primary text-primary text-xs font-bold rounded flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">
                          {book.bookType === 'DIGITAL' ? 'laptop_chromebook' : 'menu_book'}
                        </span>{" "}
                        {book.bookType}
                      </span>
                      <span
                        className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-bold rounded flex items-center gap-1"
                      >
                        <span
                          className="material-symbols-outlined text-[14px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          check_circle
                        </span>{" "}
                        Available
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          <Link to="/home" className="w-full py-4 border-2 border-dashed border-border rounded-xl text-muted-foreground hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2 text-sm font-bold">
            <span className="material-symbols-outlined">add_circle</span>
            Add more books to your request
          </Link>
        </div>

        {/* Right Side: Summary Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-[104px] bg-card border border-border rounded-xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-border bg-muted/30">
              <h2 className="text-xl font-bold text-foreground">
                Borrowing Summary
              </h2>
            </div>

            <div className="p-6 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">
                    Total Selected Items
                  </span>
                  <span className="font-bold text-foreground text-base">{cart.length}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center gap-2 font-medium">
                    <span className="material-symbols-outlined text-[18px]">
                      menu_book
                    </span>{" "}
                    Physical Books
                  </span>
                  <span className="font-bold text-foreground text-base">{cart.filter(b => b.bookType === 'PHYSICAL').length}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground flex items-center gap-2 font-medium">
                    <span className="material-symbols-outlined text-[18px]">
                      laptop_chromebook
                    </span>{" "}
                    Digital Copies
                  </span>
                  <span className="font-bold text-foreground text-base">{cart.filter(b => b.bookType === 'DIGITAL').length}</span>
                </div>
              </div>

              <hr className="border-border" />

              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Borrowing Rules
                  </h4>
                  <div className="bg-muted/30 p-3 rounded-lg border border-border space-y-2">
                    <div className="flex items-start gap-2 text-sm font-medium text-foreground">
                      <span className="material-symbols-outlined text-primary text-[18px]">
                        info
                      </span>
                      <span>Max 5 active loans allowed at once.</span>
                    </div>
                    <div className="flex items-start gap-2 text-sm font-medium text-foreground">
                      <span className="material-symbols-outlined text-primary text-[18px]">
                        info
                      </span>
                      <span>Return date: 14 days from pickup.</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                    Your Status
                  </h4>
                  <div className="flex items-center gap-2 text-green-700 bg-green-100 p-3 rounded-lg border border-green-200">
                    <span
                      className="material-symbols-outlined text-[20px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                    <span className="text-sm font-bold">
                      Borrow limit available (2/5 used)
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  onClick={handleSubmit}
                  disabled={cart.length === 0 || isSubmitting}
                  className="w-full bg-primary text-primary-foreground py-3.5 rounded-lg text-lg font-bold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isSubmitting ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground"></span>
                  ) : (
                    <>
                      Submit Borrow Request
                      <span className="material-symbols-outlined">
                        arrow_forward
                      </span>
                    </>
                  )}
                </button>
                <p className="text-center text-xs font-medium text-muted-foreground mt-4">
                  By clicking submit, you agree to our <br />
                  <Link
                    to="#"
                    className="font-bold hover:text-primary hover:underline underline-offset-4"
                  >
                    Borrowing Terms &amp; Conditions
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
