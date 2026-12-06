'use client';


import { AnimatePresence, motion } from 'framer-motion';
import { PanelLeft, PanelRight } from 'lucide-react';
import { createContext, ReactNode, useContext, useState } from 'react';


import { Menu } from 'lucide-react';
import { useSidebar } from '@/app/providers/sidebarProvider';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';
import { cn } from '@/lib/utils';





interface DesktopSidebarProps {
    children?: React.ReactNode;
    side?: 'left' | 'right';
    dwClose?: number;
    dwOpen?: number;
    className?: string;
}

export function DesktopSidebarWrapper({
    children,
    side = 'left',
    dwClose = 0,
    dwOpen = 256,
    className = "lg:block hidden"
}: DesktopSidebarProps) {
    const { isOpen } = useSidebar();
    return (
        <motion.div
            className={className}
            initial={false}
            animate={{
                width: isOpen(side) ? dwOpen : dwClose,
                opacity: isOpen(side) ? 1 : Math.min(1, dwClose),
                transition: {
                    width: { duration: 0.25, ease: 'easeInOut' },
                    opacity: { duration: 0.2 },
                    x: { duration: 0.25, ease: 'easeInOut' },
                },
            }}
        >
            {children}
        </motion.div>
    );
}

type SidebarType = {
    side: 'left' | 'right';
    className?: string;
    iconClose?: ReactNode;
    iconOpen?: ReactNode;
};

export function SideBarTrigger({
    side,
    className = "lg:block hidden",
    iconClose = <PanelLeft className="h-5 w-5" />,
    iconOpen = <PanelRight className="h-5 w-5" />
}: SidebarType) {
    const { toggleSidebare, isOpen } = useSidebar();
    const open = isOpen(side);
    return (
        <button
            onClick={() => toggleSidebare(side)}
            className={cn("cursor-pointer", className)}
        >
            <AnimatePresence mode="wait">
                <motion.span
                    key={open ? 'close' : 'open'}
                    initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.8, rotate: 10 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="inline-flex"
                >
                    {open ? iconClose : iconOpen}
                </motion.span>
            </AnimatePresence>
        </button>
    );
}


interface MobileSidebarProps {
    title?: ReactNode;
    children?: React.ReactNode;
    side?: 'left' | 'right';
    icon?: ReactNode;
    className?: string;
}

const MobileSidebarContext = createContext<{ setOpen: (open: boolean) => void } | undefined>(undefined);

export function useMobileSidebar() {
    return useContext(MobileSidebarContext);
}

export function MobileSidebar({
    children,
    side = 'left',
    className = 'lg:hidden md:visible',
    icon = <Menu className="h-5 w-5" />,
    title = <div className=''>Navigation</div>
}: MobileSidebarProps) {
    const [open, setOpen] = useState(false);

    return (
        <div className={className}>
            <MobileSidebarContext.Provider value={{ setOpen }}>
                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger asChild>
                        <button className="p-2  rounded-md border hover:bg-muted">
                            {icon}
                        </button>
                    </SheetTrigger>
                    <SheetContent side={side} className={cn("w-64 p-0 h-full flex flex-col gap-0")}>
                        <SheetHeader className={cn("border-b p-0 shrink-0", title ? "p-4" : "")}>
                            <SheetTitle>{title}</SheetTitle>
                        </SheetHeader>
                        <div className="flex-1 min-h-0">
                            {children}
                        </div>
                    </SheetContent>
                </Sheet>
            </MobileSidebarContext.Provider>
        </div>
    );
}