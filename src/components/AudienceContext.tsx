'use client';

import React, { createContext, useContext, useState } from 'react';

export type Audience = 'Layman' | 'Reviewer' | 'Engineer';

export interface AudienceContextType {
    audience: Audience;
    setAudience: (a: Audience) => void;
}

export const AudienceContext = createContext<AudienceContextType>({
    audience: 'Reviewer',
    setAudience: () => { },
});

export function AudienceProvider({ children }: { children: React.ReactNode }) {
    const [audience, setAudience] = useState<Audience>('Reviewer');
    return (
        <AudienceContext.Provider value={{ audience, setAudience }}>
            {children}
        </AudienceContext.Provider>
    );
}

export function useAudience() {
    return useContext(AudienceContext);
}
