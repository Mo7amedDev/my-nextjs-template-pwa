'use client'
import clsx from 'clsx';
import { Box, CarTaxiFront, File, HomeIcon, LayoutDashboard, Mail, MessageSquare, MousePointerSquareDashed, Paperclip, SendToBack, Upload, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';


import { useMobileSidebar } from "./SidebareWrapper";
import Link from 'next/link';
import { useSidebar } from '@/app/providers/sidebarProvider';

type ItemLinkeType = {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  href: string;
  side: 'left' | 'right'
}

export function SidebarItemLink({ itemLink, className }: { itemLink: ItemLinkeType, className?: string }) {
  const { isOpen } = useSidebar()
  const mobileSidebar = useMobileSidebar()
  const isopened = isOpen(itemLink.side)

  return (
    <Link
      href={itemLink.href}
      onClick={() => mobileSidebar?.setOpen(false)}
      className={cn(
        "flex items-center gap-3  rounded-lg transition-colors text-nowrap overflow-hidden",
        itemLink.active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        , !isopened
          ? "w-fit"
          : ""
        , className)}
    >
      {itemLink.icon}
      {isopened && <p className='text-sm'> {itemLink.label} </p>}
    </Link>
  );
}

const links = [
  {
    label: 'Dashboard',
    href: '/demo-dashboard',
    icon: LayoutDashboard,
    color: 'text-sky-600 dark:text-sky-400',
  },
  {
    label: 'Resend Demo',
    href: '/demo-dashboard/resend-demo',
    icon: Mail,
    color: 'text-violet-600 dark:text-violet-400',
  },
  {
    label: 'Sse Demo (Chat)',
    href: '/demo-dashboard/sse-demo',
    icon: MessageSquare,
    color: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    label: 'File Upload Demo',
    href: '/demo-dashboard/file-upload-demo',
    icon: Upload,
    color: 'text-amber-600 dark:text-amber-400',
  },
  {
    label: 'Infinite Scroll (API)',
    href: '/demo-dashboard/infinite-scroll-api',
    icon: MousePointerSquareDashed,
    color: 'text-orange-600 dark:text-orange-400',
  },
  {
    label: 'Infinite Scroll (Action)',
    href: '/demo-dashboard/infinite-scroll-action',
    icon: MousePointerSquareDashed,
    color: 'text-rose-600 dark:text-rose-400',
  },
  {
    label: 'Iframe Communication',
    href: '/demo-dashboard/iframe-demo',
    icon: SendToBack,
    color: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    label: 'Chat AI Demo (SSE)',
    href: '/demo-dashboard/chat-demo',
    icon: MessageSquare,
    color: 'text-pink-600 dark:text-pink-400',
  },
];

export default function NavLinks({
  className,
  side,
}: {
  className?: string;
  side: 'left' | 'right';
}) {
  const pathname = usePathname();

  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        const isActive = pathname.endsWith(link.href);

        return (
          <SidebarItemLink
            key={link.label}
            className={cn('px-2 py-2', className)}
            itemLink={{
              ...link,
              active: isActive,
              icon: (
                <span className="inline-flex items-center justify-center">
                  <LinkIcon className={cn('h-4 w-4 shrink-0', link.color)} />
                </span>
              ),
              side,
            }}
          />
        );
      })}
    </>
  );
}
