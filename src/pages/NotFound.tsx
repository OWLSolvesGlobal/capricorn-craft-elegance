import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Helmet } from "react-helmet-async";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Helmet>
        <title>Page Not Found — Capricorn Drapery</title>
        <meta name="description" content="The page you're looking for doesn't exist. Return to Capricorn Drapery's homepage to explore our luxury drapery services." />
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={`https://capricorndrapery.com${location.pathname}`} />
        <meta property="og:title" content="Page Not Found — Capricorn Drapery" />
        <meta property="og:description" content="The page you're looking for doesn't exist." />
        <meta property="og:url" content={`https://capricorndrapery.com${location.pathname}`} />
        <meta property="og:type" content="website" />
      </Helmet>
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold text-foreground">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="text-primary underline hover:text-primary/80">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
