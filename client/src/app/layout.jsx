import "./globals.css";
import Providers from "./providers";

export const metadata = {
  title: "TalentProbe",
  description:
    "Practice role-based mock interviews with AI and get feedback on your answers.",
  icons: { icon: "/img1.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
