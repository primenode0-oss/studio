import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M9.88 4.22a6.95 6.95 0 0 1 4.24 0" />
      <path d="M4.22 9.88a6.95 6.95 0 0 1 0 4.24" />
      <path d="M14.12 19.78a6.95 6.95 0 0 1-4.24 0" />
      <path d="M19.78 14.12a6.95 6.95 0 0 1 0-4.24" />
      <path d="M7.76 7.76a6.95 6.95 0 0 1 8.48 0" />
      <path d="M7.76 16.24a6.95 6.95 0 0 1 0-8.48" />
      <path d="M16.24 16.24a6.95 6.95 0 0 1-8.48 0" />
      <path d="M16.24 7.76a6.95 6.95 0 0 1 0 8.48" />
    </svg>
  );
}
