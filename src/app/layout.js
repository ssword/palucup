import { Inter } from 'next/font/google';
import './globals.css';
import AuthGate from '@/components/AuthGate';

const inter = Inter({ subsets: ['latin'], weight: ['400', '700', '900'] });

export const metadata = {
  title: '帕鲁杯管理中心',
  description: '帕鲁杯锦标赛管理系统',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body className={`${inter.className} antialiased`}>
        <AuthGate>{children}</AuthGate>
      </body>
    </html>
  );
}
