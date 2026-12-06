'use client';

import NavLinks from './nav-links';
import { useTranslations } from 'next-intl';
import { Button } from '../ui/button';
import { Settings } from 'lucide-react';
import { useSidebar } from '@/app/providers/sidebarProvider';
import Image from 'next/image';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { useMobileSidebar } from './SidebareWrapper';

export function LeftDashboardSidebar({ dir }: { dir?: 'rtl' | 'ltr' | 'auto' }) {
  const t = useTranslations('');
  const { isOpen } = useSidebar();
  const mobileSidebar = useMobileSidebar();
  const isLeftOpen = isOpen('left');

  return (
    <div dir={dir} className="h-full overflow-hidden border-r">
      <div className=" flex flex-col justify-between h-full w-64 py-3 ">
        {/* Top section: header + scrollable nav */}
        <aside className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="flex items-center px-3 gap-2 shrink-0 bg-background pb-3 border-b">
            <Image src="/nextjs-icon.png" width={45} height={50} alt="template image" />
            {isLeftOpen && <h2 className="text-xl font-bold">My Logo</h2>}
          </div>

          <ScrollArea className="flex-1 min-h-0 pr-1 w-full">
            <nav className="flex flex-col gap-2 px-3 mt-2">
              <NavLinks side="left" />
            </nav>
          </ScrollArea>
        </aside>

        {/* Bottom pinned action */}
        <div className="pt-4 shrink-0 px-3">
          <Button
            onClick={() => mobileSidebar?.setOpen(false)}
            className={cn("w-full justify-start gap-2", !isLeftOpen ? "w-fit" : "")}
          >
            <Settings className="size-4 shrink-0" />
            {isLeftOpen && <span>Settings</span>}
          </Button>
        </div>
      </div>
    </div>
  );
}
export function RightDashboardSidebar({ dir }: { dir?: 'rtl' | "ltr" | "auto" }) {
  const t = useTranslations('');
  const { isOpen } = useSidebar();
  const mobileSidebar = useMobileSidebar();
  const isRightOpen = isOpen('right');

  return (
    <div dir={dir} className="h-full overflow-hidden border-l">
      <div className="hidden md:flex flex-col justify-between h-full w-64 py-3 ">
        {/* Top section: header + scrollable nav */}
        <aside className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="flex items-center px-3 gap-2 shrink-0 bg-background pb-3 border-b">
            <Image src="/nextjs-icon.png" width={45} height={50} alt="template image" />
            {isRightOpen && <h2 className="text-xl font-bold">My Logo</h2>}
          </div>

          <ScrollArea className="flex-1 min-h-0 pr-1 w-full" dir={dir as any}>
            <nav className="flex flex-col gap-2 px-3">
              <NavLinks side="right" />
            </nav>
          </ScrollArea>
        </aside>

        {/* Bottom pinned action */}
        <div className="pt-4 shrink-0 px-3">
          <Button
            onClick={() => mobileSidebar?.setOpen(false)}
            className={cn("w-full justify-start gap-2", !isRightOpen ? "w-fit" : "")}
          >
            <Settings className="size-4 shrink-0" />
            {isRightOpen && <span>Settings</span>}
          </Button>
        </div>
      </div>
    </div>
  );
}
