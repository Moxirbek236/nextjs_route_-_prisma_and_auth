import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "CRM System",
  description: "Full-stack CRM application built with Next.js",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex">{children}</body>
    </html>
  )
}