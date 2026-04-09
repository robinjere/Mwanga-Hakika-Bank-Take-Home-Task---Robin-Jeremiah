import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      {/* Left panel – decorative (hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center border-r border-border bg-card relative overflow-hidden">
        {/* Abstract geometric SVG background */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.07]"
          viewBox="0 0 800 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <line x1="0" y1="200" x2="800" y2="200" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="400" x2="800" y2="400" stroke="currentColor" strokeWidth="1" />
          <line x1="0" y1="600" x2="800" y2="600" stroke="currentColor" strokeWidth="1" />
          <line x1="200" y1="0" x2="200" y2="800" stroke="currentColor" strokeWidth="1" />
          <line x1="400" y1="0" x2="400" y2="800" stroke="currentColor" strokeWidth="1" />
          <line x1="600" y1="0" x2="600" y2="800" stroke="currentColor" strokeWidth="1" />
          <circle cx="400" cy="400" r="150" stroke="currentColor" strokeWidth="1" />
          <circle cx="400" cy="400" r="250" stroke="currentColor" strokeWidth="1" />
          <rect x="250" y="250" width="300" height="300" stroke="currentColor" strokeWidth="1" />
          <line x1="100" y1="100" x2="700" y2="700" stroke="currentColor" strokeWidth="1" />
          <line x1="700" y1="100" x2="100" y2="700" stroke="currentColor" strokeWidth="1" />
        </svg>

        <div className="relative text-center space-y-4">
          <h1 className="font-mono text-5xl font-bold text-white tracking-tight">
            MHB
          </h1>
          <p className="text-muted-foreground text-sm tracking-widest uppercase">
            Digital Wallet
          </p>
          <p className="text-muted-foreground/60 text-xs max-w-[240px] mx-auto">
            Secure, fast, and reliable financial transactions at your fingertips
          </p>
        </div>
      </div>

      {/* Right panel – form */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
