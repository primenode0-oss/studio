import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M14.29 17.89c-2.99 2.07-7.05 1.35-9.12-1.64s-1.35-7.05 1.64-9.12 7.05-1.35 9.12 1.64" />
      <path d="M9.71 6.11c2.99-2.07 7.05-1.35 9.12 1.64s1.35 7.05-1.64 9.12-7.05 1.35-9.12-1.64" />
    </svg>
  );
}
