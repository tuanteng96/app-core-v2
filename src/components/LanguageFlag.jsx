import React from "react";

export default function LanguageFlag({ language, className }) {
  return language === "en" ? (
    <svg className={className} viewBox="15 0 30 30" aria-hidden="true">
      <path fill="#012169" d="M0 0h60v30H0z" />
      <path stroke="#fff" strokeWidth="6" d="m0 0 60 30M60 0 0 30" />
      <path stroke="#c8102e" strokeWidth="2" d="m0 0 60 30M60 0 0 30" />
      <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
      <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
    </svg>
  ) : (
    <svg className={className} viewBox="0 0 30 30" aria-hidden="true">
      <path fill="#da251d" d="M0 0h30v30H0z" />
      <path fill="#ff0" d="m15 6 2.1 6.5H24l-5.6 4 2.2 6.5-5.6-4-5.6 4 2.2-6.5-5.6-4h6.9z" />
    </svg>
  );
}
