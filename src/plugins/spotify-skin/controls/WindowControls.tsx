import {
  closeWindow,
  minimizeWindow,
  toggleMaximizeWindow,
} from '../lyrics/state';

/**
 * Classic macOS-style red / yellow / green window controls in the top-left
 * corner (replaces the Windows caption bar).
 */
export const WindowControls = () => (
  <div aria-label="Window controls" id="sp-window-controls" role="group">
    <button
      aria-label="Close"
      class="sp-traffic-dot close"
      onClick={() => {
        closeWindow();
      }}
      title="Close"
      type="button"
    >
      <svg aria-hidden="true" height="8" viewBox="0 0 12 12" width="8">
        <path
          d="M2.5 2.5 9.5 9.5M9.5 2.5 2.5 9.5"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width="1.8"
        />
      </svg>
    </button>
    <button
      aria-label="Minimize"
      class="sp-traffic-dot minimize"
      onClick={() => {
        minimizeWindow();
      }}
      title="Minimize"
      type="button"
    >
      <svg aria-hidden="true" height="8" viewBox="0 0 12 12" width="8">
        <path
          d="M2 6h8"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-width="1.8"
        />
      </svg>
    </button>
    <button
      aria-label="Maximize"
      class="sp-traffic-dot maximize"
      onClick={() => {
        toggleMaximizeWindow();
      }}
      title="Maximize / Restore"
      type="button"
    >
      <svg aria-hidden="true" height="8" viewBox="0 0 12 12" width="8">
        <path
          d="M3 7.5V3h4.5M9 4.5V9H4.5"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.6"
        />
      </svg>
    </button>
  </div>
);
