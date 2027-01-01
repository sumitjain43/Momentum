export default function manifest() {
  return {
    name: "Momentum Personal Assistant",
    short_name: "Momentum",
    description: "A calm productivity workspace for tasks, habits and goals.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f766e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
  };
}
