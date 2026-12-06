'use client'
import { createContext, ReactNode, useContext, useState } from "react";


interface SidebarContextType {
    isOpen: (side: 'left' | 'right') => boolean;
    toggleSidebare: (side: 'left' | 'right') => void;

}
const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

interface SidebareStateProviderProps {
    children: ReactNode;
    triggersState: { side: 'left' | 'right', isOpen: boolean }[]
}

export function SidebarProvider({ children, triggersState: initTriggersState }: SidebareStateProviderProps) {
    const [triggersState, setTriggerState] = useState<{ side: 'left' | 'right', isOpen: boolean }[]>(initTriggersState);

    const toggleSidebare = (side: 'left' | 'right') => {
        setTriggerState(triggersState.map((trig) => ({
            ...trig,
            isOpen: trig.side === side ? !trig.isOpen : trig.isOpen
        })));
    }
    const isOpen = (side: 'left' | 'right') => {
        return triggersState.find((t) => t.side == side)?.isOpen as boolean;
    }


    return <SidebarContext.Provider value={{
        isOpen,
        toggleSidebare
    }}>
        {children}
    </SidebarContext.Provider>
}

export function useSidebar() {
    const context = useContext(SidebarContext);
    if (context === undefined) {
        throw new Error("useChatState must be used within a ChatStateProvider")
    }
    return context;
}