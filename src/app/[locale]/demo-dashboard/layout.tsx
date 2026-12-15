import { SidebarProvider } from "@/app/providers/sidebarProvider"
import { LeftDashboardSidebar, RightDashboardSidebar } from "@/components/demo-dashboard/dashboard-sidebar"
import Header from "@/components/demo-dashboard/header"
import { DashboardLayout2 } from "@/components/demo-dashboard/layout"
import { ViewportSync } from "@/components/viewport-sync"
import { DesktopSidebarWrapper } from "@/components/demo-dashboard/SidebareWrapper"

const triggersSidebarState = [
    { isOpen: true, side: 'left' },
    { isOpen: false, side: 'right' }
]

export default async function PublicLayout({ children }: { children: React.ReactNode, }
) {

    //const session = await getServerSession(authOptions);
    const leftsidebarContent = <LeftDashboardSidebar dir="ltr" />
    const rightsidebarContent = <RightDashboardSidebar dir="rtl" />

    return <SidebarProvider triggersState={triggersSidebarState as any}>
        <ViewportSync />

        <DashboardLayout2

            leftDesktopSidebar={
                <DesktopSidebarWrapper dwClose={65}>
                    {leftsidebarContent}
                </DesktopSidebarWrapper>
            }
            rightDesktopSidebar={
                <DesktopSidebarWrapper dwClose={65} side="right" >
                    {rightsidebarContent}
                </DesktopSidebarWrapper>
            }
            header={<Header />}
        >
            {children}
        </DashboardLayout2>

    </SidebarProvider>

}
