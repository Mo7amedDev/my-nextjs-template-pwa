
import GoogleOneTap from "@/components/login-buttons/GoogleOneTap";
import PWAInstallButton from "@/components/PWAInstallButton";

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {

    return (
        <div>
            <GoogleOneTap />
            {children}
            {/* <Footer footerData={footerData} />
            <ChatPage className='fixed bottom-2 right-2' />
            <PWAInstallButton /> */}
        </div>
    )
}