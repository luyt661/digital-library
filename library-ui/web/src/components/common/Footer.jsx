import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full rounded-t-xl bg-muted mt-20">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 px-6 lg:px-16 py-16 max-w-7xl mx-auto">
        {/* Branding/Description */}
        <div className="flex flex-col gap-6">
          <div>
            <span className="text-xl font-bold text-primary font-serif">
              Library Management System
            </span>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              A modern gateway to scholarly resources, designed to empower
              students and researchers through friction-less access to knowledge
              and institutional archives.
            </p>
          </div>
          <div className="flex gap-4">
            <Link
              to="#"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-background text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-sm"
            >
              <span className="material-symbols-outlined text-xl">public</span>
            </Link>
            <Link
              to="#"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-background text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-sm"
            >
              <span className="material-symbols-outlined text-xl">code</span>
            </Link>
            <Link
              to="#"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-background text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-sm"
            >
              <span className="material-symbols-outlined text-xl">group</span>
            </Link>
            <Link
              to="#"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-background text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 shadow-sm"
            >
              <span className="material-symbols-outlined text-xl">
                smart_display
              </span>
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-bold text-primary uppercase tracking-wider mb-6">
            Quick Links
          </h4>
          <ul className="flex flex-col gap-4">
            <li>
              <Link
                to="/search"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                Search Book
              </Link>
            </li>
            <li>
              <Link
                to="/my-library"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                My Library
              </Link>
            </li>
            <li>
              <Link
                to="#"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                Academic Journals
              </Link>
            </li>
            <li>
              <Link
                to="/borrow-request"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                Borrow Request
              </Link>
            </li>
          </ul>
        </div>

        {/* Student Services */}
        <div>
          <h4 className="text-sm font-bold text-primary uppercase tracking-wider mb-6">
            Student Services
          </h4>
          <ul className="flex flex-col gap-4">
            <li>
              <Link
                to="#"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                Book Renewals
              </Link>
            </li>
            <li>
              <Link
                to="#"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                Study Room Booking
              </Link>
            </li>
            <li>
              <Link
                to="#"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                Research Assistance
              </Link>
            </li>
            <li>
              <Link
                to="#"
                className="text-sm text-muted-foreground hover:text-primary transition-all duration-200 hover:underline underline-offset-4"
              >
                Inter-library Loan
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-sm font-bold text-primary uppercase tracking-wider mb-6">
            Contact Info
          </h4>
          <ul className="flex flex-col gap-4">
            <li className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary shrink-0">
                location_on
              </span>
              <span className="text-sm text-muted-foreground">
                123 University Ave, Central Library, Knowledge City, 54321
              </span>
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary shrink-0">
                mail
              </span>
              <span className="text-sm text-muted-foreground">
                helpdesk@library.edu
              </span>
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary shrink-0">
                call
              </span>
              <span className="text-sm text-muted-foreground">
                +1 (555) 0123-4567
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border px-6 lg:px-16 py-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-muted-foreground text-center md:text-left">
            © 2026 Library Management System | Built with React + Spring Boot +
            Microservices
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <Link
              to="#"
              className="text-xs text-muted-foreground hover:text-primary transition-all duration-200"
            >
              Privacy Policy
            </Link>
            <Link
              to="#"
              className="text-xs text-muted-foreground hover:text-primary transition-all duration-200"
            >
              Terms of Service
            </Link>
            <Link
              to="#"
              className="text-xs text-muted-foreground hover:text-primary transition-all duration-200"
            >
              Cookie Policy
            </Link>
            <Link
              to="#"
              className="text-xs text-muted-foreground hover:text-primary transition-all duration-200"
            >
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
