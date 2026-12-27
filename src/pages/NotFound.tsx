import { Link } from 'react-router-dom';
import ClipFlowLogo from '@/components/ClipFlowLogo';
import { Scissors } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bg px-6 text-center">
      <ClipFlowLogo size={40} />
      <div className="flex flex-col items-center gap-2">
        <Scissors size={32} className="text-primary" />
        <h1 className="font-display text-3xl font-extrabold text-text">This page got cut.</h1>
        <p className="max-w-sm text-sm text-muted">
          The link you followed doesn't exist on ClipFlow. The edit bay is still open though.
        </p>
      </div>
      <Link
        to="/"
        className="min-h-[44px] rounded-xl bg-primary px-6 py-2.5 font-semibold text-text transition-transform hover:scale-[1.03] active:scale-[0.97]"
      >
        Back to Home
      </Link>
    </div>
  );
}
