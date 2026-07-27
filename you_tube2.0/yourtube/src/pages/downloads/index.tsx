import Head from "next/head";
import DownloadsContent from "@/components/DownloadsContent";
import { Download } from "lucide-react";

export default function DownloadsPage() {
  return (
    <>
      <Head>
        <title>Your Downloads — YourTube</title>
        <meta
          name="description"
          content="View and manage all videos you have downloaded. Track your download history and plan usage."
        />
      </Head>
      <main className="flex-1 p-6 max-w-4xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center">
            <Download className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Downloads</h1>
            <p className="text-sm text-gray-500">
              Videos you have saved for offline viewing
            </p>
          </div>
        </div>
        <DownloadsContent />
      </main>
    </>
  );
}
