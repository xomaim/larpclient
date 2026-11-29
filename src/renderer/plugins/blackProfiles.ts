import type { Plugin } from "../plugins";

// Makes profile cards / popouts pure black (only visible to you).
const CSS = `
[class*="userProfileOuter"], [class*="userProfileInner"],
[class*="userPopoutOuter"], [class*="userPopoutInner"],
[class*="profileCard"], [class*="overlayBackground"],
[class*="userPanelOuter"], [class*="userPanelInner"],
[class*="body_"][class*="profile"] {
  background: #000 !important;
  --profile-body-background-color: #000 !important;
  --profile-body-background-hover: #111 !important;
  --profile-gradient-primary-color: #000 !important;
  --profile-gradient-secondary-color: #000 !important;
  --background-primary: #000 !important;
  --background-secondary: #000 !important;
}`;

let style: HTMLStyleElement | null = null;

export default {
    name: "BlackProfiles",
    description: "Make every profile card pure black (only you see this)",
    enabledByDefault: true,
    start() {
        style = document.createElement("style");
        style.id = "larpclient-blackprofiles";
        style.textContent = CSS;
        document.head.appendChild(style);
    },
    stop() { style?.remove(); style = null; }
} satisfies Plugin;
