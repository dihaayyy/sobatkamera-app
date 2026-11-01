import type { Metadata } from "next";
import Header from "@/components/layouts/Header";
import ChatApp from "@/components/chat/ChatApp";
import { singleParam } from "@/components/store/StoreUI";

export const metadata: Metadata = { title: "Chat - SobatKamera" };

type SearchParams = Record<string, string | string[] | undefined>;

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const activeId = singleParam((await searchParams).c);

  return (
    <>
      <Header />
      <main className="bg-gray-50 pt-36 pb-4 md:pt-24 md:pb-6">
        <div className="container mx-auto h-[calc(100dvh-10rem)] min-h-[26rem] px-4 md:h-[calc(100dvh-7.5rem)]">
          <ChatApp activeId={activeId} />
        </div>
      </main>
    </>
  );
}
