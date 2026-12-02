import React from 'react';

interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Safely renders validated Schema.org JSON-LD.
 * Escapes closing script sequences to prevent HTML breakout.
 */
export default function JsonLd({ data }: JsonLdProps) {
  const serialized = JSON.stringify(data).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
