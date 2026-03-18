import './globals.css';
import { AuthProvider } from '../context/AuthContext';

export const metadata = {
  title: 'AeroPath — Aerospace Learning & Certification',
  description: 'Your gateway to aerospace education. Enroll in courses, earn certificates, and launch your career.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
