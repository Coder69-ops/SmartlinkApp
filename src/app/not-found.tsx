
// src/app/not-found.tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-4xl font-bold text-gray-800">404 - Not Found</h1>
      <p className="text-lg text-gray-600">The link you are looking for does not exist.</p>
      <Link href="/" className="mt-4 px-4 py-2 font-bold text-white bg-blue-500 rounded hover:bg-blue-700">
        Create a new link
      </Link>
    </div>
  );
}
