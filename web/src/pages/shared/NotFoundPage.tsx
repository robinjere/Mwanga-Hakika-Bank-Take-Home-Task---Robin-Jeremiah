import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-bold text-foreground">404</h1>
        <p className="text-muted-foreground">Page not found</p>
        <Link to="/" className="inline-block text-sm text-primary underline underline-offset-4 hover:text-primary/80">
          Go home
        </Link>
      </div>
    </div>
  );
}
