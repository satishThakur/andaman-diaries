import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Andaman Diaries 2026",description:"Shared trip expenses"};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>;}
