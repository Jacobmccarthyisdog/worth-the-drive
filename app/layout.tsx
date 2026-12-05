import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:{default:"Worth the Drive?",template:"%s | Worth the Drive?"},description:"A transparent Colorado mountain briefing for tomorrow's ride."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
