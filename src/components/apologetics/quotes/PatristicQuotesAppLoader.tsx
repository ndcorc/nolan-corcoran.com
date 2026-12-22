'use client';

import dynamic from 'next/dynamic';
import Loading from '@/components/shared/Loading';

/** Renders the full list in the browser only: as server HTML, 1,000+ quotes make the page several times larger. */
export const PatristicQuotesAppLoader = dynamic(
    () => import('./PatristicQuotesApp').then((module) => module.PatristicQuotesApp),
    { ssr: false, loading: () => <Loading /> }
);
