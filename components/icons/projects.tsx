import { useId, type SVGProps } from "react";
import type { ProjectIconName } from "@/types/projects";

type IconProps = SVGProps<SVGSVGElement>;

/** Project marks: a 24px grid, solid shapes with a fainter second tone, coloured by `currentColor`. */

/** Soko: a plane under a radar sweep. */
function FlightRadar(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75" opacity="0.5" />
      <path d="M12 12V2a10 10 0 0 1 10 10Z" fill="currentColor" opacity="0.3" />
      <path
        transform="rotate(45 12 12) translate(12 12) scale(1.1) translate(-12 -11.8)"
        fill="currentColor"
        d="M12 4.2c.9 0 1.4 1 1.4 2.2v3.1l5.8 3.7v1.8l-5.8-1.7v3l2 1.5v1.4L12 18.4l-3.4.8v-1.4l2-1.5v-3L4.8 15v-1.8l5.8-3.7V6.4c0-1.2.5-2.2 1.4-2.2Z"
      />
    </svg>
  );
}

/** Potok ("stream"): a padlock with a stream running through it. */
function StreamLock(props: IconProps) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <path fill="#fff" d="M0 0h24v24H0z" />
        <path stroke="#000" strokeWidth="2.2" d="M0 15.75q3-3.4 6 0t6 0 6 0 6 0" />
      </mask>
      <path d="M7.75 10V6.75a4.25 4.25 0 0 1 8.5 0V10" stroke="currentColor" strokeWidth="2.2" opacity="0.65" />
      <rect x="3.5" y="9.5" width="17" height="12.5" rx="3" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}

/** Wi-Fi probe requests: a signal whose outer ring dissolves into dots. */
function HiddenSignal(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" {...props}>
      <path d="M1.74 9.24a14.5 14.5 0 0 1 20.52 0" strokeWidth="2.6" strokeDasharray="0.01 5.66" opacity="0.65" />
      <path d="M5.28 12.78a9.5 9.5 0 0 1 13.44 0M8.82 16.32a4.5 4.5 0 0 1 6.36 0" />
      <circle cx="12" cy="19.6" r="1.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Repup: a speech bubble with a star cut out of it. */
function StarFeedback(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path
        fillRule="evenodd"
        d="M5.5 3h13A3.5 3.5 0 0 1 22 6.5v8a3.5 3.5 0 0 1-3.5 3.5h-6.7l-4.2 3.5c-.65.54-1.6.08-1.6-.77V18h-.5A3.5 3.5 0 0 1 2 14.5v-8A3.5 3.5 0 0 1 5.5 3ZM12.00 5.85L13.26 9.01L16.66 9.24L14.04 11.41L14.88 14.71L12.00 12.9L9.12 14.71L9.96 11.41L7.34 9.24L10.74 9.01Z"
      />
    </svg>
  );
}

export const PROJECT_ICONS: Record<ProjectIconName, (props: IconProps) => React.ReactNode> = {
  "flight-radar": FlightRadar,
  "stream-lock": StreamLock,
  "hidden-signal": HiddenSignal,
  "star-feedback": StarFeedback,
};
