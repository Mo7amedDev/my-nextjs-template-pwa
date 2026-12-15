
import { ListStartIcon } from "lucide-react";
import ThemeSelector from "@/components/theme-selector";
import LanguageSelector from "@/components/language-selector";
import { Button } from "../ui/button";
import { MobileSidebar, SideBarTrigger } from "./SidebareWrapper";
import { LeftDashboardSidebar } from "./dashboard-sidebar";

export function Logo() {
    return <div>My Logo</div>
}

export default function Header() {

    return (
        <header className="sticky top-0 z-50 shrink-0 w-full  border-b bg-background px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <MobileSidebar title={null}>
                    <LeftDashboardSidebar />
                </MobileSidebar>

                <SideBarTrigger side="left" />
                <div className='hidden md:block'>
                    <Logo />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className='flex gap-2 items-center'>
                    <Button><ListStartIcon />Upgrade Now</Button>
                    <ThemeSelector />
                    <LanguageSelector />

                </div>
                <SideBarTrigger side="right" />
            </div>

        </header>
    );
}
